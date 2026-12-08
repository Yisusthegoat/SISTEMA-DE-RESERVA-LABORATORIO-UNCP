import 'dotenv/config';
import { z } from 'zod';
import { prisma } from '../src/config/database.js';
import { hashPassword } from '../src/modules/auth/auth.service.js';
import { permissionCodes, rolePermissions } from '../src/common/access.js';

const seedEnv = z.object({ SEED_ADMIN_PASSWORD: z.string().min(12).max(128), SEED_MANAGER_PASSWORD: z.string().min(12).max(128), SEED_STUDENT_PASSWORD: z.string().min(12).max(128) }).parse(process.env);
const roles = [
  { code: 'ADMIN', name: 'Administrador', description: 'Administración del sistema' },
  { code: 'LAB_MANAGER', name: 'Encargado de laboratorio', description: 'Gestión operativa del laboratorio' },
  { code: 'STUDENT', name: 'Estudiante', description: 'Consulta y solicitudes propias' },
];
async function main() {
  for (const code of permissionCodes) await prisma.permission.upsert({ where: { code }, update: {}, create: { code, name: code, description: code, module: code.split('.')[0] } });
  for (const data of roles) {
    const role = await prisma.role.upsert({ where: { code: data.code }, update: {}, create: data });
    const permissions = await prisma.permission.findMany({ where: { code: { in: [...rolePermissions[data.code]] } } });
    await prisma.rolePermission.createMany({ data: permissions.map(p => ({ roleId: role.id, permissionId: p.id })), skipDuplicates: true });
  }
  const demos = [
    { email: 'admin@example.test', firstName: 'Admin', lastName: 'Demostración', role: 'ADMIN', password: seedEnv.SEED_ADMIN_PASSWORD },
    { email: 'encargado@example.test', firstName: 'Encargado', lastName: 'Demostración', role: 'LAB_MANAGER', password: seedEnv.SEED_MANAGER_PASSWORD },
    { email: 'estudiante@example.test', firstName: 'Estudiante', lastName: 'Demostración', role: 'STUDENT', password: seedEnv.SEED_STUDENT_PASSWORD },
  ];
  for (const demo of demos) {
    if (await prisma.user.findUnique({ where: { email: demo.email } })) continue;
    const role = await prisma.role.findUniqueOrThrow({ where: { code: demo.role } });
    await prisma.user.create({ data: { firstName: demo.firstName, lastName: demo.lastName, email: demo.email, passwordHash: await hashPassword(demo.password), roles: { create: { roleId: role.id } } } });
  }
}
main().then(() => console.info('Seed completado')).catch(error => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
