import { Router } from 'express';
import { authenticate, requirePermission } from '../../middlewares/authenticate.js';
import * as c from './loans.controller.js';
export const loansRouter = Router(); loansRouter.use(authenticate); loansRouter.get('/',c.list); loansRouter.post('/',requirePermission('loans.create'),c.create); loansRouter.post('/:id/approve',requirePermission('loans.approve'),c.transition('approve')); loansRouter.post('/:id/reject',requirePermission('loans.reject'),c.transition('reject')); loansRouter.post('/:id/deliver',requirePermission('loans.deliver'),c.transition('deliver')); loansRouter.post('/:id/cancel',requirePermission('loans.cancel_own'),c.transition('cancel')); loansRouter.post('/:id/returns',requirePermission('returns.register'),c.registerReturn);
export const returnsRouter = Router();
returnsRouter.use(authenticate);
returnsRouter.get('/', requirePermission('returns.register'), async (req, res) => { res.json(await (await import('./loans.service.js')).listReturns(req.query)); });
