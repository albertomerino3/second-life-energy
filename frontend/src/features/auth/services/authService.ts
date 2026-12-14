import { apiFetch } from '../../../services/api'
import { saveSession } from '../../../services/session'
import type { SessionRole } from '../../../services/session'
import type { AcceptInvitationPayload, AuthCredentials, AuthProfile, AuthResponse, InvitationDetails } from '../types/auth'

const ROLE_PRIORITY: SessionRole[] = ['admin', 'teacher', 'student']

function sessionRole(roles: string[]): SessionRole | undefined {
    return ROLE_PRIORITY.find(role => roles.includes(role))
}

async function startSession(result: AuthResponse, email: string) {
    if (!result.token || !Number.isFinite(result.expiresIn) || result.expiresIn <= 0) {
        throw new Error('El servidor no ha devuelto una sesión válida.')
    }
    const profile = await apiFetch<AuthProfile>('/auth/me', {
        method: 'GET',
        headers: { Authorization: `Bearer ${result.token}` },
    })
    saveSession({
        token: result.token,
        username: profile.email || email,
        expiresAt: Date.now() + result.expiresIn * 1000,
        userId: profile.id,
        name: profile.name,
        role: sessionRole(profile.roles ?? []),
    })
    return result
}

export const authService = {
    async login({ email, password }: AuthCredentials) {
        const bytes = new TextEncoder().encode(`${email.trim()}:${password}`)
        const credentials = btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''))
        const result = await apiFetch<AuthResponse>('/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Basic ${credentials}` },
        })
        return startSession(result, email.trim())
    },

    getInvitation: (code: string) => apiFetch<InvitationDetails>(`/auth/invitations/${encodeURIComponent(code.trim())}`, {
        method: 'GET',
    }, true),

    async acceptInvitation(payload: AcceptInvitationPayload, email: string) {
        const result = await apiFetch<AuthResponse>('/auth/accept-invitation', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        }, true)
        return startSession(result, email)
    },
}
