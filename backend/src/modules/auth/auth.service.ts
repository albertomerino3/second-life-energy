import bcrypt from "bcryptjs";
import jwt, { JwtPayload, SignOptions } from "jsonwebtoken";
import { User } from "../users/user.model.js";
import { Role } from "../roles/role.model.js";
import { UserRole } from "../user-roles/user-role.model.js";
import { Invitation } from "../invitations/invitation.model.js";
import { InvitationService } from "../invitations/invitation.service.js";
import { RbacService } from "../rbac/rbac.service.js";
import { AuditLogService } from "../audit-logs/audit-log.service.js";
import { sequelize } from "../../config/database.js";
import { env } from "../../config/env.js";

export type InvitationProblem = "not_found" | "used" | "expired";

type InvitationPreviewResult =
    | { status: InvitationProblem }
    | { status: "valid"; invitation: { email: string; role: string | null; expiresAt: Date } };

type AcceptInvitationResult =
    | { status: InvitationProblem | "email_taken" }
    | { status: "accepted"; user: User };

export class AuthService {
    static async validateCredentials(email: string, password: string): Promise<User | null> {
        const user = await User.unscoped().findOne({
            where: { email },
        });

        if (!user || !user.isActive) {
            return null;
        }

        const validPassword = await bcrypt.compare(password, user.passwordHash);

        if (!validPassword) {
            return null;
        }

        return user;
    }

    static async register(email: string, password: string): Promise<User> {
        const passwordHash = await bcrypt.hash(password, 10);
        return User.create({ name: email, email, passwordHash });
    }

    static generateToken(userId: number): { token: string; expiresIn: number } {
        const token = jwt.sign({}, env.JWT_SECRET, {
            algorithm: "HS256",
            subject: String(userId),
            expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
            issuer: "second-life-energy-api",
            audience: "second-life-energy-client",
        });

        const { iat = 0, exp = 0 } = jwt.decode(token) as JwtPayload;

        return { token, expiresIn: exp - iat };
    }

    static async getProfile(user: User) {
        const roles = await RbacService.getUserRoleNames(user.id);
        return { id: user.id, name: user.name, email: user.email, roles };
    }

    static invitationProblem(invitation: Invitation): "used" | "expired" | null {
        if (invitation.usedAt) {
            return "used";
        }
        if (new Date(invitation.expiresAt).getTime() <= Date.now()) {
            return "expired";
        }
        return null;
    }

    static async getInvitationPreview(code: string): Promise<InvitationPreviewResult> {
        const invitation = await InvitationService.findByCode(code);
        if (!invitation) {
            return { status: "not_found" };
        }

        const problem = AuthService.invitationProblem(invitation);
        if (problem) {
            return { status: problem };
        }

        const role = await Role.findByPk(invitation.roleId, { attributes: ["name"] });

        return {
            status: "valid",
            invitation: { email: invitation.email, role: role?.name ?? null, expiresAt: invitation.expiresAt },
        };
    }

    static async acceptInvitation(code: string, name: string, password: string): Promise<AcceptInvitationResult> {
        const passwordHash = await bcrypt.hash(password, 10);

        return sequelize.transaction<AcceptInvitationResult>(async (transaction) => {
            const invitation = await InvitationService.findByCode(code, { transaction, lock: transaction.LOCK.UPDATE });
            if (!invitation) {
                return { status: "not_found" };
            }

            const problem = AuthService.invitationProblem(invitation);
            if (problem) {
                return { status: problem };
            }

            const existingUser = await User.findOne({ where: { email: invitation.email }, transaction });
            if (existingUser) {
                return { status: "email_taken" };
            }

            const user = await User.create(
                { name, email: invitation.email, passwordHash, isActive: true },
                { transaction }
            );
            const userRole = await UserRole.create({ userId: user.id, roleId: invitation.roleId }, { transaction });
            await invitation.update({ usedAt: new Date() }, { transaction });
            await AuditLogService.create({
                userId: user.id,
                entity: "UserRole",
                entityId: user.id,
                action: "create",
                previousValues: null,
                newValues: { userId: user.id, roleId: userRole.roleId, assignedAt: userRole.assignedAt, invitationId: invitation.id },
            }, transaction);

            return { status: "accepted", user };
        });
    }
}
