import { z } from 'zod';
const name = z.string().trim().min(1).max(100);
const description = z.string().trim().max(500);
export const roleIdSchema = z.uuid();
export const createRoleSchema = z.object({ name, code: z.string().regex(/^[A-Z][A-Z0-9_]{1,49}$/), description }).strict();
export const updateRoleSchema = z.object({ name: name.optional(), description: description.optional(), isActive: z.boolean().optional() }).strict().refine(v => Object.keys(v).length > 0);
export const rolePermissionsSchema = z.object({ permissionIds: z.array(z.uuid()).max(100).refine(a => new Set(a).size === a.length) }).strict();
