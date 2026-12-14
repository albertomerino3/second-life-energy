import { apiFetch } from '../../../services/api'

export interface ContactPayload {
    name: string
    email: string
    reason: string
    message: string
    privacyAccepted: boolean
}

export interface ContactResult {
    reference: string
    simulated: boolean
    message: string
}

export const contactService = {
    send: (payload: ContactPayload) => apiFetch<ContactResult>('/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    }, true),
}
