import { createHash, randomBytes } from 'node:crypto';
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { prisma } from '../../config/database.js';
import { env } from '../../config/env.js';
import { AppError } from '../../common/errors.js';

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');
const passwordOptions = { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;
export const hashPassword = (password: string) => argon2.hash(password, passwordOptions);
const dummyHash = hashPassword(randomBytes(32).toString('hex'));
const expires = () => new Date(Date.now() + env.REFRESH_TOKEN_DAYS * 86400000);
const accessToken = (userId: string, sessionId: string) => jwt.sign({ sid: sessionId }, env.JWT_SECRET, { subject: userId, expiresIn: env.ACCESS_TOKEN_SECONDS, issuer: 'fis-lab', audience: 'fis-lab-api', algorithm: 'HS256' });
const freshToken = () => randomBytes(32).toString('base64url');

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  const valid = await argon2.verify(user?.passwordHash ?? await dummyHash, password);
  if (!user?.isActive || !valid) throw new AppError(401, 'Credenciales inválidas');
  const token = freshToken();
  const session = await prisma.$transaction(async tx => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(870031)`;
    const current = await tx.user.findUnique({ where: { id: user.id } });
    if (!current?.isActive || current.passwordHash !== user.passwordHash) throw new AppError(401, 'Credenciales inválidas');
    return tx.refreshSession.create({ data: { userId: user.id, tokenHash: hashToken(token), expiresAt: expires() } });
  });
  return { refreshToken: token, accessToken: accessToken(user.id, session.id) };
}
export async function refresh(token: string) {
  const replacement = freshToken();
  return prisma.$transaction(async tx => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(870031)`;
    const session = await tx.refreshSession.findUnique({ where: { tokenHash: hashToken(token) }, include: { user: true } });
    if (!session || !session.user.isActive || session.revokedAt || session.expiresAt <= new Date()) throw new AppError(401, 'Sesión inválida');
    const revoked = await tx.refreshSession.updateMany({ where: { id: session.id, revokedAt: null }, data: { revokedAt: new Date() } });
    if (revoked.count !== 1) throw new AppError(401, 'Sesión inválida');
    const next = await tx.refreshSession.create({ data: { userId: session.userId, tokenHash: hashToken(replacement), expiresAt: expires() } });
    return { refreshToken: replacement, accessToken: accessToken(session.userId, next.id) };
  });
}
export async function logout(token: string) {
  await prisma.refreshSession.updateMany({ where: { tokenHash: hashToken(token), revokedAt: null }, data: { revokedAt: new Date() } });
}
export async function changePassword(userId: string, currentPassword: string, newPassword: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || !(await argon2.verify(user.passwordHash, currentPassword))) throw new AppError(401, 'Credenciales inválidas');
  const passwordHash = await hashPassword(newPassword);
  await prisma.$transaction(async tx => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(870031)`;
    const changed = await tx.user.updateMany({ where: { id: userId, isActive: true, passwordHash: user.passwordHash }, data: { passwordHash } });
    if (changed.count !== 1) throw new AppError(409, 'La cuenta cambió; vuelva a intentar');
    await tx.refreshSession.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } });
  });
}
