import { z } from 'zod';
export const list = z.object({ search:z.string().max(100).default(''), page:z.coerce.number().int().min(1).default(1), limit:z.coerce.number().int().min(1).max(100).default(20), from:z.union([z.iso.date(),z.literal('')]).default(''), to:z.union([z.iso.date(),z.literal('')]).default(''), status:z.string().max(40).default('') }).refine(v => !v.from || !v.to || v.from <= v.to, {message:'Rango de fechas inválido'});
export const reportType = z.enum(['reservations','loans','returns','inventory','overdue','low-stock','utilization']);
