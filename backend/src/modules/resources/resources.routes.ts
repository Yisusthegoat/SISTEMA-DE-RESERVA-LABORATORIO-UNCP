import { Router } from 'express';
import { authenticate, requirePermission } from '../../middlewares/authenticate.js';
import * as c from './resources.controller.js';
export const equipmentRouter = Router(); equipmentRouter.use(authenticate); equipmentRouter.get('/',requirePermission('equipment.read'),c.listEquipment); equipmentRouter.post('/',requirePermission('equipment.manage'),c.createEquipment); equipmentRouter.patch('/:id',requirePermission('equipment.manage'),c.updateEquipment);
export const componentsRouter = Router(); componentsRouter.use(authenticate); componentsRouter.get('/',requirePermission('components.read'),c.listComponents); componentsRouter.post('/',requirePermission('components.manage'),c.createComponent); componentsRouter.patch('/:id',requirePermission('components.manage'),c.updateComponent);
export const inventoryRouter = Router(); inventoryRouter.use(authenticate); inventoryRouter.get('/movements',requirePermission('components.manage'),c.listMovements); inventoryRouter.post('/movements',requirePermission('components.manage'),c.move);
