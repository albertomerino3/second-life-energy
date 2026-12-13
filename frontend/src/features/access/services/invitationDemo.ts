export interface DemoInvitation {
    code: string
    name: string
    email: string
    roleLabel: string
    expiresOn: string
}

export type InvitationCheck =
    | { valid: true; invitation: DemoInvitation }
    | { valid: false; error: string }

const validInvitations: DemoInvitation[] = [
    { code: 'SIM-INV-0007', name: 'Lucas', email: 'lucas@centro.es', roleLabel: 'Alumno', expiresOn: '20/12/2026' },
]

const expiredInvitations: Record<string, string> = {
    'SIM-INV-0003': '01/12/2026',
}

const usedInvitations = ['SIM-INV-0001']

export const DEMO_CODE = validInvitations[0].code

export function checkInvitation(value: string): InvitationCheck {
    const code = value.trim().toUpperCase()
    if (!code) return { valid: false, error: 'Error: escribe el código de invitación que has recibido.' }
    if (usedInvitations.includes(code)) return { valid: false, error: 'Error: esta invitación ya se ha usado. Si es tuya, inicia sesión.' }
    const expiredOn = expiredInvitations[code]
    if (expiredOn) return { valid: false, error: `Error: esta invitación caducó el ${expiredOn}. Pide una nueva a quien te invitó.` }
    const invitation = validInvitations.find(item => item.code === code)
    if (!invitation) return { valid: false, error: 'Error: este código no existe. Revisa que lo has copiado completo.' }
    return { valid: true, invitation }
}

let pendingInvitation: DemoInvitation | null = null

export function setPendingInvitation(invitation: DemoInvitation | null) {
    pendingInvitation = invitation
}

export function getPendingInvitation() {
    return pendingInvitation
}
