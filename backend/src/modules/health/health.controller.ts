import type { Request, Response } from 'express';
import { checkDatabase } from './health.service.js';

export async function getHealth(_req: Request, res: Response): Promise<void> {
  try {
    await checkDatabase();
    res.status(200).json({ status: 'ok', database: 'available' });
  } catch {
    res.status(503).json({ status: 'degraded', database: 'unavailable' });
  }
}
