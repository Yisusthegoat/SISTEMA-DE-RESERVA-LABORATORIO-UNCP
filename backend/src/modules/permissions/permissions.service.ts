import { prisma } from '../../config/database.js';
export async function listPermissions() { return prisma.permission.findMany({ orderBy: [{ module: 'asc' }, { code: 'asc' }] }); }
