import { z } from 'zod';
export const id = z.uuid();
export const list = z.object({ status: z.enum(['PENDING','APPROVED','REJECTED','CANCELLED','FINISHED','']).default(''), page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(10) });
export const create = z.object({ laboratoryId: z.uuid(), startsAt: z.iso.datetime({ offset: true }), endsAt: z.iso.datetime({ offset: true }), purpose: z.string().trim().min(1).max(500), participants: z.number().int().positive().max(10000), observations: z.string().max(1000) }).strict();
export const reject = z.object({ reason: z.string().trim().min(1).max(1000) }).strict();
