import { prisma } from '../../config/database.js';
import { AppError } from '../../common/errors.js';
import type { z } from 'zod';
import type { laboratory, schedules } from './laboratories.validators.js';
export async function list(search: string, status: '' | 'ACTIVE' | 'MAINTENANCE' | 'INACTIVE', page: number, limit: number) {
  const where = { ...(status ? { status } : {}), ...(search ? { OR: [{ code: { contains: search, mode: 'insensitive' as const } }, { name: { contains: search, mode: 'insensitive' as const } }, { location: { contains: search, mode: 'insensitive' as const } }] } : {}) };
  const [items, total] = await prisma.$transaction([prisma.laboratory.findMany({ where, include: { schedules: true }, orderBy: { name: 'asc' }, skip: (page - 1) * limit, take: limit }), prisma.laboratory.count({ where })]); return { items, total, page, limit };
}
export async function save(actorId: string, id: string | undefined, data: z.infer<typeof laboratory>) {
  return prisma.$transaction(async tx => { if (id && !await tx.laboratory.findUnique({ where: { id } })) throw new AppError(404, 'Laboratorio no encontrado'); const result = id ? await tx.laboratory.update({ where: { id }, data, include: { schedules: true } }) : await tx.laboratory.create({ data, include: { schedules: true } }); await tx.auditLog.create({ data: { actorId, action: id ? 'UPDATE' : 'CREATE', entity: 'Laboratory', entityId: result.id, description: result.code } }); return result; });
}
export async function setSchedules(actorId: string, id: string, input: z.infer<typeof schedules>) {
  return prisma.$transaction(async tx => { await tx.$queryRaw`SELECT id FROM "Laboratory" WHERE id = ${id}::uuid FOR UPDATE`; if (!await tx.laboratory.findUnique({ where: { id } })) throw new AppError(404, 'Laboratorio no encontrado'); await tx.laboratorySchedule.deleteMany({ where: { laboratoryId: id } }); await tx.laboratorySchedule.createMany({ data: input.schedules.map(s => ({ ...s, laboratoryId: id })) }); await tx.auditLog.create({ data: { actorId, action: 'SCHEDULES_UPDATE', entity: 'Laboratory', entityId: id } }); return tx.laboratory.findUniqueOrThrow({ where: { id }, include: { schedules: true } }); });
}
export async function availability(id: string, date: string) {
  const start = new Date(`${date}T00:00:00-05:00`); if (Number.isNaN(start.getTime()) || new Date(start.getTime() - 5 * 3600000).toISOString().slice(0,10) !== date) throw new AppError(400, 'Fecha inválida');
  const end = new Date(start.getTime() + 86400000); const lab = await prisma.laboratory.findUnique({ where: { id }, include: { schedules: true } }); if (!lab) throw new AppError(404, 'Laboratorio no encontrado'); if (lab.status !== 'ACTIVE') return { date, intervals: [] };
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay(); const reservations = await prisma.reservation.findMany({ where: { laboratoryId: id, status: 'APPROVED', startsAt: { lt: end }, endsAt: { gt: start } }, select: { startsAt: true, endsAt: true } });
  const format = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2,'0')}:${String(minutes % 60).padStart(2,'0')}`;
  const minutes = (value: string) => Number(value.slice(0,2)) * 60 + Number(value.slice(3));
  const intervals: { startTime: string; endTime: string }[] = [];
  for (const schedule of lab.schedules.filter(s => s.weekday === weekday)) { let free = [{ start: minutes(schedule.startTime), end: minutes(schedule.endTime) }]; for (const r of reservations) { const a = Math.max(0, Math.floor((r.startsAt.getTime() - start.getTime()) / 60000)); const b = Math.min(1440, Math.ceil((r.endsAt.getTime() - start.getTime()) / 60000)); free = free.flatMap(f => b <= f.start || a >= f.end ? [f] : [{ start: f.start, end: Math.min(a, f.end) }, { start: Math.max(b, f.start), end: f.end }].filter(p => p.start < p.end)); } intervals.push(...free.map(f => ({ startTime: format(f.start), endTime: format(f.end) }))); }
  return { date, intervals: intervals.sort((a,b) => a.startTime.localeCompare(b.startTime)) };
}
