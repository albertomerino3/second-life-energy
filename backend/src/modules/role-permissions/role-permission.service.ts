import { RolePermission } from "./role-permission.model.js";
import { Role } from "../roles/role.model.js";
import { Permission } from "../permissions/permission.model.js";
import { AuditLogService } from "../audit-logs/audit-log.service.js";
import { sequelize } from "../../config/database.js";

const includeRelations = [
  { model: Role, as: "role", attributes: ["id", "name"] },
  { model: Permission, as: "permission", attributes: ["id", "code"] },
];

export class RolePermissionService {
  static async findAll(filters: { roleId?: number; permissionId?: number } = {}) {
    const where: Record<string, number> = {};
    if (filters.roleId) where.roleId = filters.roleId;
    if (filters.permissionId) where.permissionId = filters.permissionId;

    return RolePermission.findAll({
      where,
      include: includeRelations,
      order: [["roleId", "ASC"], ["permissionId", "ASC"]],
    });
  }

  static async findByRoleId(roleId: number) {
    return RolePermissionService.findAll({ roleId });
  }

  static async findById(roleId: number, permissionId: number) {
    return RolePermission.findOne({
      where: { roleId, permissionId },
      include: includeRelations,
    });
  }

  static async create(data: { roleId: number; permissionId: number }, userId: number) {
    await sequelize.transaction(async (transaction) => {
      await RolePermission.create(data, { transaction });
      await AuditLogService.create({
        userId,
        entity: "RolePermission",
        entityId: data.roleId,
        action: "create",
        previousValues: null,
        newValues: { roleId: data.roleId, permissionId: data.permissionId },
      }, transaction);
    });
    return RolePermissionService.findById(data.roleId, data.permissionId);
  }

  static async delete(rolePermission: RolePermission, userId: number) {
    await sequelize.transaction(async (transaction) => {
      await rolePermission.destroy({ transaction });
      await AuditLogService.create({
        userId,
        entity: "RolePermission",
        entityId: rolePermission.roleId,
        action: "delete",
        previousValues: { roleId: rolePermission.roleId, permissionId: rolePermission.permissionId },
        newValues: null,
      }, transaction);
    });
  }
}
