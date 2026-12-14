import { Request, Response, NextFunction } from "express";
import { ResourceService } from "./resource.service.js";
import { RbacService } from "../rbac/rbac.service.js";

export class ResourceController {
    static async getAll(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = res.locals.authUser?.user?.id;
            const resources = await ResourceService.findAll({
                search: typeof req.query.search === "string" ? req.query.search : undefined,
                type: typeof req.query.type === "string" ? req.query.type : undefined,
                topic: typeof req.query.topic === "string" ? req.query.topic : undefined,
                difficulty: typeof req.query.difficulty === "string" ? req.query.difficulty : undefined,
                status: typeof req.query.status === "string" ? req.query.status : undefined,
                authorId: Number(req.query.authorId) || undefined,
                tag: typeof req.query.tag === "string" ? req.query.tag : undefined,
            }, {
                userId,
                isAdmin: userId ? await RbacService.isAdmin(userId) : false,
            });
            res.json(resources);
        } catch (error) {
            next(error);
        }
    }

    static async getById(req: Request, res: Response, next: NextFunction) {
        try {
            const id = Number(req.params.id);
            const resource = await ResourceService.findById(id);
            if (!resource || !(await ResourceService.canView(resource, res.locals.authUser?.user?.id))) {
                res.status(404).json({
                    message: "Resource not found",
                });
                return;
            }
            res.json(resource);
        } catch (error) {
            next(error);
        }
    }

    static async create(req: Request, res: Response, next: NextFunction) {
        try {
            const { title, description, type, topic, difficulty, url, status, publishedAt } = req.body;
            const authorId = res.locals.authUser.user.id;
            const validationError = ResourceService.validate(req.body);
            if (validationError) {
                res.status(400).json({
                    message: validationError,
                });
                return;
            }
            const resource = await ResourceService.create({
                authorId,
                title,
                description,
                type,
                topic,
                difficulty,
                url,
                status,
                publishedAt
            });
            res.status(201).json(resource);
        } catch (error) {
            next(error);
        }
    }

    static async update(req: Request, res: Response, next: NextFunction) {
        try {
            const id = Number(req.params.id);
            const resource = await ResourceService.findById(id);
            if (!resource) {
                res.status(404).json({
                    message: "Resource not found",
                });
                return;
            }
            const userId = res.locals.authUser.user.id;
            if (resource.authorId !== userId && !(await RbacService.isAdmin(userId))) {
                res.status(403).json({
                    message: "You can only edit your own resources",
                });
                return;
            }
            const { authorId, ...data } = req.body;
            const validationError = ResourceService.validate({ ...resource.toJSON(), ...data });
            if (validationError) {
                res.status(400).json({
                    message: validationError,
                });
                return;
            }
            const updatedResource = await ResourceService.update(
                resource,
                data
            );
            res.json(updatedResource);
        } catch (error) {
            next(error);
        }
    }

    static async delete(req: Request, res: Response, next: NextFunction) {
        try {
            const id = Number(req.params.id);
            const resource = await ResourceService.findById(id);
            if (!resource) {
                res.status(404).json({
                    message: "Resource not found",
                });
                return;
            }
            const userId = res.locals.authUser.user.id;
            if (resource.authorId !== userId && !(await RbacService.isAdmin(userId))) {
                res.status(403).json({
                    message: "You can only delete your own resources",
                });
                return;
            }
            await ResourceService.delete(resource);
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    }
}