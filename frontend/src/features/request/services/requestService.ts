import { apiFetch } from '../../../services/api'
import type { CreatedRequest, RequestContact, RequestLine } from '../types/request'

const json = { 'Content-Type': 'application/json' }

export const requestService = {
    async send(contact: RequestContact, lines: RequestLine[]) {
        const request = await apiFetch<CreatedRequest>('/requests', {
            method: 'POST',
            headers: json,
            body: JSON.stringify({ contactName: contact.contactName, contactEmail: contact.contactEmail, notes: contact.notes || null }),
        }, true)
        for (const line of lines) {
            await apiFetch('/request-items', {
                method: 'POST',
                headers: json,
                body: JSON.stringify({ requestId: request.id, articleId: line.articleId, quantity: line.quantity }),
            }, true)
        }
        return request
    },
}
