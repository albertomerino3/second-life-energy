import { Request, Response, NextFunction } from "express";
import { ContactService } from "./contact.service.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class ContactController {

    static async send(req: Request, res: Response, next: NextFunction) {
        try {
            const { name, email, reason, message, privacyAccepted } = req.body;
            if (!name?.trim() || !email?.trim() || !message?.trim()) {
                res.status(400).json({ message: "name, email and message are required" });
                return;
            }
            if (!EMAIL_PATTERN.test(email.trim())) {
                res.status(400).json({ message: "email is not valid" });
                return;
            }
            if (privacyAccepted !== true) {
                res.status(400).json({ message: "The privacy information must be accepted" });
                return;
            }
            const result = ContactService.send({
                name: name.trim(),
                email: email.trim(),
                reason: reason?.trim() || null,
                message: message.trim(),
            });
            res.json(result);
        } catch (error) {
            next(error);
        }
    }
}
