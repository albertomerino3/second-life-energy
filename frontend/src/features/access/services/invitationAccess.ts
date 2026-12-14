import { ROLE_LABELS } from '../../../services/session'
import type { SessionRole } from '../../../services/session'
import { authService } from '../../auth/services/authService'
import type { InvitationDetails } from '../../auth/types/auth'

export interface ValidInvitation extends InvitationDetails {
    code: string
}

export type InvitationCheck =
    | { valid: true; invitation: ValidInvitation }
    | { valid: false; error: string }

export const CODE_EXAMPLE = 'SLE-1A2B3C4D'

const API_ERRORS: Record<string, string> = {
    'Invitation not found': 'Error: este código no existe. Revisa que lo has copiado completo.',
    'Invitation has expired': 'Error: esta invitación ha caducado. Pide una nueva a quien te invitó.',
    'Invitation has already been used': 'Error: esta invitación ya se ha usado. Si es tuya, inicia sesión.',
    'A user with this email already exists': 'Error: ya existe una cuenta con este correo. Inicia sesión.',
}

export function invitationErrorText(error: unknown, fallback: string) {
    const message = error instanceof Error ? error.message : ''
    return API_ERRORS[message] ?? fallback
}

export function invitationRoleText(role: string | null) {
    if (!role) return 'Sin rol'
    return ROLE_LABELS[role as SessionRole] ?? role
}

export async function checkInvitation(value: string): Promise<InvitationCheck> {
    const code = value.trim().toUpperCase()
    if (!code) return { valid: false, error: 'Error: escribe el código de invitación que has recibido.' }
    try {
        const invitation = await authService.getInvitation(code)
        return { valid: true, invitation: { ...invitation, code } }
    } catch (error) {
        return { valid: false, error: invitationErrorText(error, 'Error: no se pudo comprobar la invitación. Inténtalo de nuevo.') }
    }
}

let pendingInvitation: ValidInvitation | null = null

export function setPendingInvitation(invitation: ValidInvitation | null) {
    pendingInvitation = invitation
}

export function getPendingInvitation() {
    return pendingInvitation
}
