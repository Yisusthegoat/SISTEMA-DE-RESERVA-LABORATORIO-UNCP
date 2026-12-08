import type { RequestHandler } from 'express';
import { requirePermission } from '../../middlewares/authenticate.js';
import { statusSchema } from './users.validators.js';
export const requireStatusPermission: RequestHandler = (req, res, next) => {
  const { isActive } = statusSchema.parse(req.body);
  return requirePermission(isActive ? 'users.activate' : 'users.deactivate')(req, res, next);
};
