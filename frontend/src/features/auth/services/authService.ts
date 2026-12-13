import { apiFetch } from '../../../services/api'
import { saveSession } from '../../../services/session'
import type { SessionRole } from '../../../services/session'
import type { AuthCredentials, AuthResponse } from '../types/auth'

interface Profile {
    userId?: number
    name: string
    role: SessionRole
}

function userIdFromToken(token: string): number | undefined {
    try {
        const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
        const id = Number(payload.sub)
        return Number.isInteger(id) ? id : undefined
    } catch {
        return undefined
    }
}

function nameFromEmail(email: string) {
    return email.split('@')[0].split(/[._-]+/).filter(Boolean)
        .map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(' ')
}

async function loadProfile(token: string, email: string): Promise<Profile> {
    const userId = userIdFromToken(token)
    const headers = { Authorization: `Bearer ${token}` }
    const user = userId
        ? await apiFetch<{ name: string; roles?: { name: string }[] }>(`/users/${userId}`, { headers }).catch(() => null)
        : null
    if (user) {
        const roleName = user.roles?.[0]?.name
        const role: SessionRole = roleName === 'teacher' || roleName === 'student' ? roleName : 'admin'
        return { userId, name: user.name, role }
    }
    const role: SessionRole = await apiFetch('/article-reviews', { headers }).then(() => 'teacher' as const, () => 'student' as const)
    return { userId, name: nameFromEmail(email), role }
}

export const authService = {
    async login({ email, password }: AuthCredentials) {
        const bytes = new TextEncoder().encode(`${email.trim()}:${password}`)
        const credentials = btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''))
        const result = await apiFetch<AuthResponse>('/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Basic ${credentials}` },
        })

        if (!result.token || !Number.isFinite(result.expiresIn) || result.expiresIn <= 0) {
            throw new Error('El servidor no ha devuelto una sesión válida.');
        }
        const profile = await loadProfile(result.token, email.trim())
        saveSession({ token: result.token, username: email.trim(), expiresAt: Date.now() + result.expiresIn * 1000, ...profile })

        return result
    },
}
