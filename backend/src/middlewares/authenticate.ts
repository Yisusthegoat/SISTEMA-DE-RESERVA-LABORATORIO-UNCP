import jwt from 'jsonwebtoken';
import { z } from 'zod';
import type { RequestHandler } from 'express';
import { env } from '../config/env.js';
import { prisma } from '../config/database.js';
import { AppError } from '../common/errors.js';
import type { PermissionCode } from '../common/access.js';

export const authenticate: RequestHandler = async (req, res, next) => {
  const match = /^Bearer (.+)$/.exec(req.get('authorization') ?? '');
  if (!match) throw new AppError(401, 'Autenticación requerida');
  let subject: string;
  let sessionId: string;
  try {
    const decoded = jwt.verify(match[1], env.JWT_SECRET, { algorithms: ['HS256'], issuer: 'fis-lab', audience: 'fis-lab-api' });
    if (typeof decoded === 'string' || !z.uuid().safeParse(decoded.sub).success || !z.uuid().safeParse(decoded.sid).success || typeof decoded.sub !== 'string' || typeof decoded.sid !== 'string') throw new Error('invalid');
    subject = decoded.sub;
    sessionId = decoded.sid;
  } catch { throw new AppError(401, 'Token inválido o expirado'); }
  const user = await prisma.user.findUnique({ where: { id: subject }, include: { roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } } } });
  const session = await prisma.refreshSession.findFirst({ where: { id: sessionId, userId: subject, revokedAt: null, expiresAt: { gt: new Date() } }, select: { id: true } });
  if (!user?.isActive || !session) throw new AppError(401, 'Usuario o sesión no disponible');
  const roles = user.roles.filter(r => r.role.isActive).map(r => r.role);
  res.locals.auth = { id: user.id, roles: roles.map(r => r.code), permissions: [...new Set(roles.flatMap(r => r.permissions.map(p => p.permission.code)))] };
  next();
};
export const requirePermission = (permission: PermissionCode): RequestHandler => (_req, res, next) => {
  const auth = res.locals.auth as { permissions: string[] } | undefined;
  if (!auth?.permissions.includes(permission)) throw new AppError(403, 'Permiso insuficiente');
  next();
};
export const requireRole = (role: string): RequestHandler => (_req, res, next) => {
  const auth = res.locals.auth as { roles: string[] } | undefined;
  if (!auth?.roles.includes(role)) throw new AppError(403, 'Rol insuficiente');
  next();
};
export const requireTrustedOrigin: RequestHandler = (req, _res, next) => {
  if (req.get('origin') !== env.CLIENT_ORIGIN) throw new AppError(403, 'Origen no autorizado');
  next();
};
