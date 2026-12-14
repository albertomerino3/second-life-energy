import { createHash, randomBytes } from "node:crypto";
import { FindOptions, InferAttributes, Op, WhereOptions } from "sequelize";
import { Invitation } from "./invitation.model.js";
import { User } from "../users/user.model.js";
import { Role } from "../roles/role.model.js";

const includeRelations = [
    { model: User, as: "invitedBy", attributes: ["id", "name", "email"] },
    { model: Role, as: "role", attributes: ["id", "name"] },
];

function withoutToken(invitation: Invitation) {
    const { tokenHash, ...safeInvitation } = invitation.toJSON();
    return safeInvitation;
}

export class InvitationService {
    static generateCode() {
        return `SLE-${randomBytes(4).toString("hex").toUpperCase()}`;
    }

    static hashCode(code: string) {
        return createHash("sha256").update(code.trim().toUpperCase()).digest("hex");
    }

    static async findAll(filters: { state?: string; invitedById?: number } = {}) {
        const now = new Date();
        let where: WhereOptions = {};

        if (filters.state === "pending") {
            where = { usedAt: null, expiresAt: { [Op.gt]: now } };
        } else if (filters.state === "used") {
            where = { usedAt: { [Op.ne]: null } };
        } else if (filters.state === "expired") {
            where = { usedAt: null, expiresAt: { [Op.lte]: now } };
        }

        if (filters.invitedById !== undefined) {
            where = { ...where, invitedById: filters.invitedById };
        }

        return Invitation.findAll({
            where,
            include: includeRelations,
            order: [["id", "ASC"]],
        });
    }

    static async findById(id: number, invitedById?: number) {
        return Invitation.findOne({
            where: invitedById === undefined ? { id } : { id, invitedById },
            include: includeRelations,
        });
    }

    static async findByCode(code: string, options: Omit<FindOptions<InferAttributes<Invitation>>, "where"> = {}) {
        return Invitation.findOne({
            where: { tokenHash: InvitationService.hashCode(code) },
            ...options,
        });
    }

    static async findRoleById(id: number) {
        return Number.isInteger(id) ? Role.findByPk(id) : null;
    }

    static async findRoleByName(name: string) {
        return Role.findOne({ where: { name } });
    }

    static async isEmailRegistered(email: string) {
        const user = await User.findOne({ where: { email }, attributes: ["id"] });
        return !!user;
    }

    static async create(data: {
        invitedById: number;
        roleId: number;
        email: string;
        tokenHash: string;
        expiresAt: Date;
        usedAt?: Date | null;
    }) {
        const invitation = await Invitation.create(data);
        return withoutToken(invitation);
    }

    static async update(
        invitation: Invitation,
        data: {
            roleId?: number;
            email?: string;
        }
    ) {
        await invitation.update(data, {
            fields: ["roleId", "email"],
        });
        return InvitationService.findById(invitation.id);
    }

    static async delete(invitation: Invitation) {
        await invitation.destroy();
    }
}
