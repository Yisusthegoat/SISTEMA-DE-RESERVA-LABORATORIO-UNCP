import { Router } from 'express';
import { authenticate, requirePermission } from '../../middlewares/authenticate.js';
import * as s from './insights.service.js';
import * as v from './insights.validators.js';
export const dashboardRouter=Router(); dashboardRouter.use(authenticate); dashboardRouter.get('/',requirePermission('dashboard.read'),async (_req,res)=>{res.json(await s.dashboard(res.locals.auth));});
export const auditRouter=Router(); auditRouter.use(authenticate); auditRouter.get('/',requirePermission('audit.read'),async (req,res)=>{res.json(await s.audit(v.list.parse(req.query)));});
export const reportsRouter=Router(); reportsRouter.use(authenticate,requirePermission('reports.read')); reportsRouter.get('/:type/csv',async (req,res)=>{const type=v.reportType.parse(req.params.type); const data=await s.report(type,v.list.parse(req.query),true); res.type('text/csv').attachment(`reporte-${type}.csv`).send(s.csv(data));}); reportsRouter.get('/:type',async (req,res)=>{res.json(await s.report(v.reportType.parse(req.params.type),v.list.parse(req.query)));});
