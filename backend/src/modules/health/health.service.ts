import { prisma } from '../../config/database.js';
export async function checkDatabase(): Promise<void> { await prisma.$queryRaw`SELECT 1`; }
