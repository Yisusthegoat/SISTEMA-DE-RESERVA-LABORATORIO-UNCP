import { ZodError } from 'zod';
import { Prisma } from '../generated/prisma/client.js';
import type { ErrorRequestHandler } from 'express';

export class AppError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  void next;
  if (error instanceof AppError) { res.status(error.status).json({ message: error.message }); return; }
  if (error instanceof ZodError) { res.status(400).json({ message: 'Datos inválidos', issues: error.issues.map(i => ({ path: i.path, message: i.message })) }); return; }
  if (error instanceof SyntaxError && 'status' in error && error.status === 400) { res.status(400).json({ message: 'JSON inválido' }); return; }
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') { res.status(409).json({ message: 'El registro ya existe' }); return; }
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') { res.status(409).json({ message: 'Conflicto concurrente; vuelva a intentar' }); return; }
  console.error(error);
  res.status(500).json({ message: 'Error interno del servidor' });
};
