import crypto from "node:crypto";

export interface ContactMessage {
    name: string;
    email: string;
    reason: string | null;
    message: string;
}

export class ContactService {

    static send(contact: ContactMessage) {
        const year = new Date().getFullYear();
        const random = crypto.randomBytes(3).toString("hex").toUpperCase();
        return {
            reference: `MSG-${year}-${random}`,
            simulated: true,
            name: contact.name,
            message: "Message received in demo mode: no email has been sent and the data is not stored.",
        };
    }
}
