import type { RequestHandler } from 'express';
import { env } from '../../config/env.js';
import { getUser } from '../users/users.service.js';
import * as auth from './auth.service.js';
import { loginSchema, changePasswordSchema, parseRefreshCookie } from './auth.validators.js';
const cookieOptions = { httpOnly: true, secure: env.NODE_ENV === 'production', sameSite: 'strict' as const, path: '/api/auth', maxAge: env.REFRESH_TOKEN_DAYS * 86400000 };
export const login: RequestHandler = async (req, res) => {
  const body = loginSchema.parse(req.body);
  const result = await auth.login(body.email, body.password);
  res.cookie('refreshToken', result.refreshToken, cookieOptions).json({ accessToken: result.accessToken, expiresIn: env.ACCESS_TOKEN_SECONDS });
};
export const refresh: RequestHandler = async (req, res) => {
  const result = await auth.refresh(parseRefreshCookie(req.cookies));
  res.cookie('refreshToken', result.refreshToken, cookieOptions).json({ accessToken: result.accessToken, expiresIn: env.ACCESS_TOKEN_SECONDS });
};
export const logout: RequestHandler = async (req, res) => {
  await auth.logout(parseRefreshCookie(req.cookies));
  res.clearCookie('refreshToken', { ...cookieOptions, maxAge: undefined }).json({ message: 'Sesión cerrada' });
};
export const me: RequestHandler = async (_req, res) => {
  const context = res.locals.auth as { id: string; permissions: string[] };
  res.json({ ...await getUser(context.id), permissions: context.permissions });
};
export const changePassword: RequestHandler = async (req, res) => {
  const body = changePasswordSchema.parse(req.body);
  await auth.changePassword((res.locals.auth as { id: string }).id, body.currentPassword, body.newPassword);
  res.clearCookie('refreshToken', { ...cookieOptions, maxAge: undefined }).json({ message: 'Contraseña actualizada; vuelva a iniciar sesión' });
};
