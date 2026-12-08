import { app } from './app.js';
import { env } from './config/env.js';
import { prisma } from './config/database.js';
const server = app.listen(env.PORT, () => console.info(`API disponible en el puerto ${env.PORT}`));
async function shutdown() { server.close(async () => { await prisma.$disconnect(); process.exit(0); }); setTimeout(() => process.exit(1), 10000).unref(); }
process.on('SIGINT', shutdown); process.on('SIGTERM', shutdown);
