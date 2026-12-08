import { Router } from 'express';
import { authenticate, requirePermission } from '../../middlewares/authenticate.js';
import { list } from './permissions.controller.js';
export const permissionsRouter = Router();
permissionsRouter.get('/', authenticate, requirePermission('permissions.read'), list);
