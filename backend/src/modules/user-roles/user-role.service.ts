import { UserRole } from "./user-role.model.js";
import { FindOptions } from "sequelize";
import { User } from "../users/user.model.js";
import { Role } from "../roles/role.model.js";
import { AuditLogService } from "../audit-logs/audit-log.service.js";
import { sequelize } from "../../config/database.js";

const includeRelations = [
    { model: User, as: "user", attributes: ["id", "name", "email"] },
    { model: Role, as: "role", attributes: ["id", "name"] },
];

export class UserRoleService {
    static async findAll(filters: { userId?: number; roleId?: number } = {}) {
        const where: Record<string, number> = {};
        if (filters.userId) where.userId = filters.userId;
        if (filters.roleId) where.roleId = filters.roleId;

        return UserRole.findAll({
            where,
            include: includeRelations,
            order: [["userId", "ASC"], ["roleId", "ASC"]],
        });
    }

    static async findById(userId: number, roleId: number, options?: FindOptions) {
        return UserRole.findOne({
            where: { userId, roleId },
            include: includeRelations,
            ...options,
        });
    }

    static async create(
        data: {
            userId: number;
            roleId: number;
            assignedAt?: Date;
        },
        actorId: number
    ) {
        await sequelize.transaction(async (transaction) => {
            const userRole = await UserRole.create(data, { transaction });
            await AuditLogService.create({
                userId: actorId,
                entity: "UserRole",
                entityId: userRole.userId,
                action: "create",
                previousValues: null,
                newValues: { userId: userRole.userId, roleId: userRole.roleId, assignedAt: userRole.assignedAt },
            }, transaction);
        });
        return UserRoleService.findById(data.userId, data.roleId);
    }

    static async update(
        userRole: UserRole,
        data: {
            assignedAt?: Date;
        },
        actorId: number
    ) {
        const previousAssignedAt = userRole.assignedAt;
        await sequelize.transaction(async (transaction) => {
            await userRole.update(data, { fields: ["assignedAt"], transaction });
            await AuditLogService.create({
                userId: actorId,
                entity: "UserRole",
                entityId: userRole.userId,
                action: "update",
                previousValues: { userId: userRole.userId, roleId: userRole.roleId, assignedAt: previousAssignedAt },
                newValues: { userId: userRole.userId, roleId: userRole.roleId, assignedAt: userRole.assignedAt },
            }, transaction);
        });
        return userRole;
    }

    static async delete(userRole: UserRole, actorId: number) {
        await sequelize.transaction(async (transaction) => {
            await userRole.destroy({ transaction });
            await AuditLogService.create({
                userId: actorId,
                entity: "UserRole",
                entityId: userRole.userId,
                action: "delete",
                previousValues: { userId: userRole.userId, roleId: userRole.roleId, assignedAt: userRole.assignedAt },
                newValues: null,
            }, transaction);
        });
    }
}