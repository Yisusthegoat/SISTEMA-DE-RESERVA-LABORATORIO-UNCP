import type { RequestHandler } from 'express';
import * as service from './reservations.service.js';
import * as v from './reservations.validators.js';
export const list: RequestHandler = async (req,res) => { res.json(await service.listReservations(res.locals.auth, v.list.parse(req.query))); };
export const create: RequestHandler = async (req,res) => { res.status(201).json(await service.createReservation(res.locals.auth.id, v.create.parse(req.body))); };
export const transition = (action: 'approve' | 'reject' | 'cancel' | 'finish'): RequestHandler => async (req,res) => { const reason = action === 'reject' ? v.reject.parse(req.body).reason : ''; res.json(await service.transition(res.locals.auth, v.id.parse(req.params.id), action, reason)); };
