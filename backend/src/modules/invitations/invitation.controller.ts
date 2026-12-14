import { Request, Response, NextFunction } from "express";
import { InvitationService } from "./invitation.service.js";
import { RbacService } from "../rbac/rbac.service.js";

const INVITATION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export class InvitationController {
    static async getAll(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = res.locals.authUser.user.id;
            const isAdmin = await RbacService.isAdmin(userId);
            const invitations = await InvitationService.findAll({
                state: typeof req.query.state === "string" ? req.query.state : undefined,
                invitedById: isAdmin ? undefined : userId,
            });
            res.json(invitations);
        } catch (error) {
            next(error);
        }
    }

    static async getById(req: Request, res: Response, next: NextFunction) {
        try {
            const id = Number(req.params.id);
            const userId = res.locals.authUser.user.id;
            const isAdmin = await RbacService.isAdmin(userId);
            const invitation = await InvitationService.findById(id, isAdmin ? undefined : userId);
            if (!invitation) {
                res.status(404).json({
                    message: "Invitation not found",
                });
                return;
            }
            res.json(invitation);
        } catch (error) {
            next(error);
        }
    }

    static async create(req: Request, res: Response, next: NextFunction) {
        try {
            const { roleId, email } = req.body ?? {};
            if (!email || !String(email).trim()) {
                res.status(400).json({
                    message: "email is required",
                });
                return;
            }

            const role = roleId === undefined || roleId === null || roleId === ""
                ? await InvitationService.findRoleByName("student")
                : await InvitationService.findRoleById(Number(roleId));
            if (!role || role.name === "guest") {
                res.status(400).json({
                    message: "roleId must be an existing role other than guest",
                });
                return;
            }

            const userId = res.locals.authUser.user.id;
            if (role.name !== "student" && !(await RbacService.isAdmin(userId))) {
                res.status(403).json({
                    message: "Only administrators can invite roles other than student",
                });
                return;
            }

            const normalizedEmail = String(email).trim();
            if (await InvitationService.isEmailRegistered(normalizedEmail)) {
                res.status(409).json({
                    message: "A user with this email already exists",
                });
                return;
            }

            const code = InvitationService.generateCode();
            const invitation = await InvitationService.create({
                invitedById: userId,
                roleId: role.id,
                email: normalizedEmail,
                tokenHash: InvitationService.hashCode(code),
                expiresAt: new Date(Date.now() + INVITATION_TTL_MS),
                usedAt: null,
            });
            res.status(201).json({ ...invitation, code });
        } catch (error) {
            next(error);
        }
    }

    static async update(req: Request, res: Response, next: NextFunction) {
        try {
            const id = Number(req.params.id);
            const userId = res.locals.authUser.user.id;
            const isAdmin = await RbacService.isAdmin(userId);
            const invitation = await InvitationService.findById(id, isAdmin ? undefined : userId);
            if (!invitation) {
                res.status(404).json({
                    message: "Invitation not found",
                });
                return;
            }
            if (invitation.usedAt) {
                res.status(409).json({
                    message: "A used invitation cannot be modified",
                });
                return;
            }

            const { roleId, email } = req.body ?? {};
            const data: { roleId?: number; email?: string } = {};

            if (roleId !== undefined) {
                const role = await InvitationService.findRoleById(Number(roleId));
                if (!role || role.name === "guest") {
                    res.status(400).json({
                        message: "roleId must be an existing role other than guest",
                    });
                    return;
                }
                if (role.name !== "student" && !isAdmin) {
                    res.status(403).json({
                        message: "Only administrators can invite roles other than student",
                    });
                    return;
                }
                data.roleId = role.id;
            }
            if (email !== undefined) data.email = String(email).trim();

            const updatedInvitation = await InvitationService.update(invitation, data);
            res.json(updatedInvitation);
        } catch (error) {
            next(error);
        }
    }

    static async delete(req: Request, res: Response, next: NextFunction) {
        try {
            const id = Number(req.params.id);
            const userId = res.locals.authUser.user.id;
            const isAdmin = await RbacService.isAdmin(userId);
            const invitation = await InvitationService.findById(id, isAdmin ? undefined : userId);
            if (!invitation) {
                res.status(404).json({
                    message: "Invitation not found",
                });
                return;
            }
            await InvitationService.delete(invitation);
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    }
}
