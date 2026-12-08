import type { RequestHandler } from 'express';
import { listPermissions } from './permissions.service.js';
export const list: RequestHandler = async (_req, res) => { res.json(await listPermissions()); };
