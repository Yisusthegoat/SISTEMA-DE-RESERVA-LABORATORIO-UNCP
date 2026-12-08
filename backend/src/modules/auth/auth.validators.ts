import { z } from 'zod';
import { AppError } from '../../common/errors.js';
export const loginSchema = z.object({ email: z.string().trim().toLowerCase().email().max(254), password: z.string().max(128) }).strict();
export const changePasswordSchema = z.object({ currentPassword: z.string().max(128), newPassword: z.string().min(12).max(128) }).strict();
export function parseRefreshCookie(cookies: unknown): string {
  const result = z.object({ refreshToken: z.string().min(20).max(100) }).safeParse(cookies);
  if (!result.success) throw new AppError(401, 'Sesión inválida');
  return result.data.refreshToken;
}
