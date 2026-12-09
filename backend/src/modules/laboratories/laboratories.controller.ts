import type { RequestHandler } from 'express';
import * as service from './laboratories.service.js';
import * as v from './laboratories.validators.js';
export const list: RequestHandler = async (req,res) => { const q = v.page.parse(req.query); res.json(await service.list(q.search,q.status,q.page,q.limit)); };
export const create: RequestHandler = async (req,res) => { res.status(201).json(await service.save(res.locals.auth.id, undefined, v.laboratory.parse(req.body))); };
export const update: RequestHandler = async (req,res) => { res.json(await service.save(res.locals.auth.id, v.id.parse(req.params.id), v.laboratory.parse(req.body))); };
export const schedules: RequestHandler = async (req,res) => { res.json(await service.setSchedules(res.locals.auth.id, v.id.parse(req.params.id), v.schedules.parse(req.body))); };
export const availability: RequestHandler = async (req,res) => { res.json(await service.availability(v.id.parse(req.params.id), v.day.parse(req.query).date)); };
