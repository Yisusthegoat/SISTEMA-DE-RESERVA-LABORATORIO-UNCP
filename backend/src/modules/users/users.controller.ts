import type { RequestHandler } from 'express';
import * as service from './users.service.js';
import { idSchema, listUsersSchema, createUserSchema, updateUserSchema, statusSchema, assignRolesSchema } from './users.validators.js';
export const list: RequestHandler = async (req, res) => {
  const q = listUsersSchema.parse(req.query);
  res.json(await service.listUsers(q.search, q.isActive === undefined ? undefined : q.isActive === 'true', q.page, q.limit));
};
export const get: RequestHandler = async (req, res) => { res.json(await service.getUser(idSchema.parse(req.params.id))); };
export const create: RequestHandler = async (req, res) => { res.status(201).json(await service.createUser(createUserSchema.parse(req.body))); };
export const update: RequestHandler = async (req, res) => { res.json(await service.updateUser(idSchema.parse(req.params.id), updateUserSchema.parse(req.body))); };
export const status: RequestHandler = async (req, res) => { res.json(await service.setStatus(idSchema.parse(req.params.id), statusSchema.parse(req.body).isActive)); };
export const roles: RequestHandler = async (req, res) => { res.json(await service.setRoles(idSchema.parse(req.params.id), assignRolesSchema.parse(req.body).roleIds)); };
