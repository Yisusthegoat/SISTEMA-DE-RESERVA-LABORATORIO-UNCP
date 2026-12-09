import type { RequestHandler } from 'express';
import * as s from './loans.service.js';
import * as v from './loans.validators.js';
export const list: RequestHandler = async (req,res) => { res.json(await s.listLoans(res.locals.auth,v.list.parse(req.query))); };
export const create: RequestHandler = async (req,res) => { res.status(201).json(await s.createLoan(res.locals.auth.id,v.create.parse(req.body))); };
export const transition = (action:'approve'|'reject'|'deliver'|'cancel'): RequestHandler => async (req,res) => { res.json(await s.transition(res.locals.auth,v.id.parse(req.params.id),action, action === 'approve' || action === 'deliver' ? v.quantities.parse(req.body) : undefined, action === 'reject' ? v.reject.parse(req.body).reason : '')); };
export const registerReturn: RequestHandler = async (req,res) => { res.status(201).json(await s.registerReturn(res.locals.auth.id,v.id.parse(req.params.id),v.returns.parse(req.body))); };
