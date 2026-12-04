import { User } from "./user.model.js";
import { Role } from "../roles/role.model.js";
import { Op } from "sequelize";

const includeRoles = [
    {
        model: Role,
        as: "roles",
        attributes: ["id", "name"],
        through: { attributes: ["assignedAt"] },
    },
];

function withoutPassword(user: User) {
    const { passwordHash, ...safeUser } = user.toJSON();
    return safeUser;
}

export class UserService {
    static async findAll(filters: { isActive?: boolean } = {}) {
        return User.findAll({
            where: filters.isActive === undefined ? {} : { isActive: filters.isActive },
            include: includeRoles,
            order: [["id", "ASC"]],
        });
    }

static async findUpdatedAfter(date: Date) {
    return User.findAll({
        where: { updatedAt: { [Op.gt]: date } },
        include: includeRoles,
        order: [["updatedAt", "ASC"]],
    });
}

    static async findById(id: number) {
        return User.findByPk(id, {
            include: includeRoles,
        });
    }

    static async create(data: {
        name: string;
        email: string;
        passwordHash: string;
        isActive?: boolean;
        filename?: string | null;
    }) {
        const user = await User.create(data);
        return withoutPassword(user);
    }

    static async update(
        user: User,
        data: {
            name?: string;
            email?: string;
            passwordHash?: string;
            isActive?: boolean;
            filename?: string | null;
        }
    ) {
        const editableFields = ["name", "email", "passwordHash", "isActive", "filename"] as const;
        const fields = editableFields.filter((field) => data[field] !== undefined);
        if (fields.length === 0) {
            return withoutPassword(user);
        }
        const updatedUser = await user.update(data, { fields: [...fields] });
        return withoutPassword(updatedUser);
    }

    static async delete(user: User) {
        await user.destroy();
    }
}
