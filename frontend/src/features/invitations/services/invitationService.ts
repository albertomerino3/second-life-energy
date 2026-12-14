import { apiFetch } from '../../../services/api'

import type { CreatedInvitation, Invitation, InvitationPayload, InvitationResponse } from '../types/invitation'

const API_ERRORS: Record<string, string> = {
    'A user with this email already exists': 'Ya existe una cuenta con ese correo electrónico.',
    'Only administrators can invite roles other than student': 'Solo Administración puede invitar a un rol distinto de Alumnado colaborador.',
    'roleId must be an existing role other than guest': 'Elige un rol válido: no se puede invitar con el rol Visitante.',
    'A used invitation cannot be modified': 'Esta invitación ya se ha usado y no se puede modificar.',
    'Validation error': 'Revisa el correo electrónico: no es válido.',
}

export function invitationErrorText(error: unknown, fallback: string) {
    const message = error instanceof Error ? error.message : ''
    return API_ERRORS[message] ?? fallback
}

export const invitationService = {
    getAll: async (): Promise<Invitation[]> => {
        const invitations = await apiFetch<InvitationResponse[]>('/invitations', {
            headers: { 'Content-Type': 'application/json' },
            method: 'GET',
        })
        return invitations.map(invitation => ({ ...invitation, role: invitation.role?.name ?? 'Rol desconocido' }))
    },

    getById: (id: number) => apiFetch<InvitationResponse>(`/invitations/${id}`, {
        headers: { 'Content-Type': 'application/json' },
        method: 'GET',
    }),

    create: (payload: InvitationPayload) => apiFetch<CreatedInvitation>('/invitations', {
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
        body: JSON.stringify(payload),
    }),

    update: (id: number, payload: InvitationPayload) => apiFetch<InvitationResponse>(`/invitations/${id}`, {
        headers: { 'Content-Type': 'application/json' },
        method: 'PUT',
        body: JSON.stringify(payload),
    }),

    remove: (id: number) => apiFetch<void>(`/invitations/${id}`, {
        headers: { 'Content-Type': 'application/json' },
        method: 'DELETE',
    }),
}
