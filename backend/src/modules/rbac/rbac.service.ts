import { User } from "../users/user.model.js";
import { Permission } from "../permissions/permission.model.js";
import { Role } from "../roles/role.model.js";

export class RbacService {

  static async getUserPermissions(userId: number): Promise<string[]> {
    const permissions = await Permission.findAll({
      attributes: ["code"],
      include: [{
        model: Role,
        as: "roles",
        attributes: [],
        through: { attributes: [] },
        required: true,
        include: [{
          model: User,
          as: "users",
          attributes: [],
          through: { attributes: [] },
          where: { id: userId },
          required: true,
        }],
      }],
    });
    return permissions.map(permission => permission.code);
  }

  static async getGuestPermissions(): Promise<string[]> {
    const permissions = await Permission.findAll({
      attributes: ["code"],
      include: [{
        model: Role,
        as: "roles",
        attributes: [],
        through: { attributes: [] },
        where: { name: "guest" },
        required: true,
      }],
    });
    return permissions.map(permission => permission.code);
  }

  static async getUserRoleNames(userId: number): Promise<string[]> {
    const roles = await Role.findAll({
      attributes: ["name"],
      include: [{
        model: User,
        as: "users",
        attributes: [],
        through: { attributes: [] },
        where: { id: userId },
        required: true,
      }],
    });
    return roles.map(role => role.name);
  }

  static async isAdmin(userId: number): Promise<boolean> {
    const roles = await RbacService.getUserRoleNames(userId);
    return roles.includes("admin");
  }
}
