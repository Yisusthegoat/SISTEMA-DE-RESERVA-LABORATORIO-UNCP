import { prisma } from '../../config/database.js';
import { AppError } from '../../common/errors.js';
const include = { permissions: { include: { permission: true } } };
export async function listRoles() { return prisma.role.findMany({ include, orderBy: { code: 'asc' } }); }
export async function getRole(id: string) {
  const role = await prisma.role.findUnique({ where: { id }, include });
  if (!role) throw new AppError(404, 'Rol no encontrado');
  return role;
}
export async function createRole(data: { name: string; code: string; description: string }) { return prisma.role.create({ data }); }
export async function updateRole(id: string, data: { name?: string; description?: string; isActive?: boolean }) {
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) throw new AppError(404, 'Rol no encontrado');
  if (role.code === 'ADMIN' && data.isActive === false) throw new AppError(409, 'El rol ADMIN debe permanecer activo');
  return prisma.role.update({ where: { id }, data });
}
export async function setPermissions(id: string, permissionIds: string[]) {
  return prisma.$transaction(async tx => {
    const role = await tx.role.findUnique({ where: { id } });
    if (!role) throw new AppError(404, 'Rol no encontrado');
    if (role.code === 'ADMIN') throw new AppError(403, 'Los permisos del rol ADMIN están protegidos');
    if (await tx.permission.count({ where: { id: { in: permissionIds } } }) !== permissionIds.length) throw new AppError(400, 'Permiso no encontrado');
    await tx.rolePermission.deleteMany({ where: { roleId: id } });
    await tx.rolePermission.createMany({ data: permissionIds.map(permissionId => ({ roleId: id, permissionId })) });
    return tx.role.findUniqueOrThrow({ where: { id }, include });
  });
}
