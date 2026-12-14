const KEY = 'second-life-energy-session'
export const SESSION_EVENT = 'second-life-energy-session-change'

export type SessionRole = 'admin' | 'teacher' | 'student'

export interface Session {
    token: string
    username: string
    expiresAt: number
    userId?: number
    name?: string
    role?: SessionRole
}

export const ROLE_LABELS: Record<SessionRole, string> = {
    admin: 'Administración',
    teacher: 'Docente',
    student: 'Alumnado',
}

export function getSession(): Session | null {
    try {
        const session = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Session | null
        if (session && session.expiresAt > Date.now())
            return session
    } catch {
        return null
    }
    return null
}

export function saveSession(session: Session) {
    sessionStorage.setItem(KEY, JSON.stringify(session))
    window.dispatchEvent(new Event(SESSION_EVENT))
}

export function clearSession() {
    sessionStorage.removeItem(KEY)
    window.dispatchEvent(new Event(SESSION_EVENT))
}

let cachedRaw: string | null | undefined
let cachedSession: Session | null = null

export function getSessionSnapshot(): Session | null {
    const raw = sessionStorage.getItem(KEY)
    if (raw !== cachedRaw) {
        cachedRaw = raw
        cachedSession = getSession()
    }
    return cachedSession
}

export function subscribeSession(callback: () => void) {
    window.addEventListener(SESSION_EVENT, callback)
    return () => window.removeEventListener(SESSION_EVENT, callback)
}
