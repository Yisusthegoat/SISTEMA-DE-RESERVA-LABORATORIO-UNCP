import { Prisma } from '../../generated/prisma/client.js';
import { prisma } from '../../config/database.js';
import { AppError } from '../../common/errors.js';
import { hashPassword } from '../auth/auth.service.js';

export const userSelect = { id: true, firstName: true, lastName: true, email: true, studentCode: true, isActive: true, createdAt: true, updatedAt: true, roles: { select: { role: { select: { id: true, code: true, name: true, isActive: true } } } } } satisfies Prisma.UserSelect;
export async function getUser(id: string) {
  const user = await prisma.user.findUnique({ where: { id }, select: userSelect });
  if (!user) throw new AppError(404, 'Usuario no encontrado');
  return user;
}
export async function listUsers(search: string, isActive: boolean | undefined, page: number, limit: number) {
  const where: Prisma.UserWhereInput = { isActive, ...(search ? { OR: [{ firstName: { contains: search, mode: 'insensitive' } }, { lastName: { contains: search, mode: 'insensitive' } }, { email: { contains: search, mode: 'insensitive' } }, { studentCode: { contains: search, mode: 'insensitive' } }] } : {}) };
  const [items, total] = await prisma.$transaction([prisma.user.findMany({ where, select: userSelect, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }), prisma.user.count({ where })]);
  return { items, total, page, limit };
}
export async function createUser(data: { firstName: string; lastName: string; email: string; studentCode?: string; password: string }) {
  const { password, ...fields } = data;
  const role = await prisma.role.findUnique({ where: { code: 'STUDENT' } });
  if (!role?.isActive) throw new AppError(409, 'El rol inicial no está disponible');
  return prisma.user.create({ data: { ...fields, passwordHash: await hashPassword(password), roles: { create: { roleId: role.id } } }, select: userSelect });
}
export async function updateUser(id: string, data: { firstName?: string; lastName?: string; email?: string; studentCode?: string | null }) {
  await getUser(id);
  return prisma.user.update({ where: { id }, data, select: userSelect });
}
type Tx = Prisma.TransactionClient;
async function protectLastAdmin(tx: Tx, userId: string) {
  const current = await tx.user.findFirst({ where: { id: userId, isActive: true, roles: { some: { role: { code: 'ADMIN', isActive: true } } } }, select: { id: true } });
  if (!current) return;
  const count = await tx.user.count({ where: { isActive: true, roles: { some: { role: { code: 'ADMIN', isActive: true } } } } });
  if (count <= 1) throw new AppError(409, 'Debe permanecer al menos un administrador activo');
}
export async function setStatus(id: string, isActive: boolean) {
  return prisma.$transaction(async tx => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(870031)`;
    const target = await tx.user.findUnique({ where: { id } });
    if (!target) throw new AppError(404, 'Usuario no encontrado');
    if (!isActive) await protectLastAdmin(tx, id);
    const user = await tx.user.update({ where: { id }, data: { isActive }, select: userSelect });
    if (!isActive) await tx.refreshSession.updateMany({ where: { userId: id, revokedAt: null }, data: { revokedAt: new Date() } });
    return user;
  });
}
export async function setRoles(id: string, roleIds: string[]) {
  return prisma.$transaction(async tx => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(870031)`;
    if (!(await tx.user.findUnique({ where: { id } }))) throw new AppError(404, 'Usuario no encontrado');
    const roles = await tx.role.findMany({ where: { id: { in: roleIds }, isActive: true } });
    if (roles.length !== roleIds.length) throw new AppError(400, 'Uno o más roles no existen o están inactivos');
    if (!roles.some(role => role.code === 'ADMIN')) await protectLastAdmin(tx, id);
    await tx.userRole.deleteMany({ where: { userId: id } });
    await tx.userRole.createMany({ data: roleIds.map(roleId => ({ userId: id, roleId })) });
    return tx.user.findUniqueOrThrow({ where: { id }, select: userSelect });
  });
}
