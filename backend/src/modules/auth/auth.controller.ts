import { Request, Response, NextFunction } from "express";
import { AuthService } from "./auth.service.js";

const INVITATION_ERRORS = {
    not_found: { status: 404, message: "Invitation not found" },
    used: { status: 410, message: "Invitation has already been used" },
    expired: { status: 410, message: "Invitation has expired" },
    email_taken: { status: 409, message: "A user with this email already exists" },
};

export class AuthController {
    static async login(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { email, password } = res.locals.authUser;
            if (!email || !password) {
                res.status(400).json({ message: "Email and password are required" });
                return;
            }

            const user = await AuthService.validateCredentials(email, password);
            if (!user) {
                res.status(401).json({ message: "Non valid credentials" });
                return;
            }

            const { token, expiresIn } = AuthService.generateToken(user.id);

            res.status(200).json({ message: "Auth OK", token, tokenType: "Bearer", expiresIn });
        } catch (error) {
            next(error);
        }
    }

    static async register(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { email, password } = res.locals.authUser;
            if (!email || !password) {
                res.status(400).json({ message: "Email and password are required" });
                return;
            }

            const user = await AuthService.register(email, password);

            const { token, expiresIn } = AuthService.generateToken(user.id);

            res.status(201).json({ message: "User registered", token, tokenType: "Bearer", expiresIn });
        } catch (error) {
            next(error);
        }
    }

    static async me(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const user = res.locals.authUser?.user;
            if (!user) {
                res.status(401).json({ message: "Authentication required" });
                return;
            }

            const profile = await AuthService.getProfile(user);

            res.json(profile);
        } catch (error) {
            next(error);
        }
    }

    static async getInvitation(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const result = await AuthService.getInvitationPreview(String(req.params.code));
            if (result.status !== "valid") {
                const error = INVITATION_ERRORS[result.status];
                res.status(error.status).json({ message: error.message });
                return;
            }

            res.json(result.invitation);
        } catch (error) {
            next(error);
        }
    }

    static async acceptInvitation(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { code, name, password } = req.body ?? {};
            if (!code || !name || !String(name).trim() || !password) {
                res.status(400).json({ message: "Code, name and password are required" });
                return;
            }
            if (String(password).length < 6) {
                res.status(400).json({ message: "Password must have at least 6 characters" });
                return;
            }

            const result = await AuthService.acceptInvitation(String(code), String(name).trim(), String(password));
            if (result.status !== "accepted") {
                const error = INVITATION_ERRORS[result.status];
                res.status(error.status).json({ message: error.message });
                return;
            }

            const { token, expiresIn } = AuthService.generateToken(result.user.id);

            res.status(201).json({ message: "Invitation accepted", token, tokenType: "Bearer", expiresIn });
        } catch (error) {
            next(error);
        }
    }
}
