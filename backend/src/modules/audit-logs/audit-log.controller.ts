import { Request, Response, NextFunction } from "express";
import { AuditLogService } from "./audit-log.service.js";

export class AuditLogController {
    static async getAll(req: Request, res: Response, next: NextFunction) {
        try {
            const auditLogs = await AuditLogService.findAll({
                entity: typeof req.query.entity === "string" ? req.query.entity : undefined,
                entityId: Number(req.query.entityId) || undefined,
                userId: Number(req.query.userId) || undefined,
            });
            res.json(auditLogs);
        } catch (error) {
            next(error);
        }
    }

    static async getById(req: Request, res: Response, next: NextFunction) {
        try {
            const id = Number(req.params.id);
            const auditLog = await AuditLogService.findById(id);
            if (!auditLog) {
                res.status(404).json({
                    message: "AuditLog not found",
                });
                return;
            }
            res.json(auditLog);
        } catch (error) {
            next(error);
        }
    }
}