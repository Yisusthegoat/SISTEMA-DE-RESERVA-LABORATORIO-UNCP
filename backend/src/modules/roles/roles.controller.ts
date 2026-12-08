import type { RequestHandler } from 'express';
import * as service from './roles.service.js';
import { roleIdSchema, createRoleSchema, updateRoleSchema, rolePermissionsSchema } from './roles.validators.js';
export const list: RequestHandler = async (_req, res) => { res.json(await service.listRoles()); };
export const get: RequestHandler = async (req, res) => { res.json(await service.getRole(roleIdSchema.parse(req.params.id))); };
export const create: RequestHandler = async (req, res) => { res.status(201).json(await service.createRole(createRoleSchema.parse(req.body))); };
export const update: RequestHandler = async (req, res) => { res.json(await service.updateRole(roleIdSchema.parse(req.params.id), updateRoleSchema.parse(req.body))); };
export const permissions: RequestHandler = async (req, res) => { res.json(await service.setPermissions(roleIdSchema.parse(req.params.id), rolePermissionsSchema.parse(req.body).permissionIds)); };
