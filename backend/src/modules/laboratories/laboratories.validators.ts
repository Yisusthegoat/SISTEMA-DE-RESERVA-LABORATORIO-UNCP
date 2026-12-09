import { z } from 'zod';
export const id = z.uuid();
export const page = z.object({ search: z.string().max(100).default(''), status: z.enum(['ACTIVE','MAINTENANCE','INACTIVE','']).default(''), page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(10) });
export const laboratory = z.object({ code: z.string().trim().min(1).max(50), name: z.string().trim().min(1).max(100), description: z.string().max(500), location: z.string().trim().min(1).max(200), capacity: z.number().int().positive().max(10000), responsible: z.string().trim().min(1).max(200), status: z.enum(['ACTIVE','MAINTENANCE','INACTIVE']), observations: z.string().max(1000) }).strict();
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
export const schedules = z.object({ schedules: z.array(z.object({ weekday: z.number().int().min(0).max(6), startTime: time, endTime: time }).strict()).max(100) }).strict().superRefine(({ schedules: list }, ctx) => { list.forEach((item, i) => { if (item.startTime >= item.endTime || list.some((other, j) => i !== j && item.weekday === other.weekday && item.startTime < other.endTime && other.startTime < item.endTime)) ctx.addIssue({ code: 'custom', path: ['schedules', i], message: 'Horario inválido o superpuesto' }); }); });
export const day = z.object({ date: z.iso.date() });
