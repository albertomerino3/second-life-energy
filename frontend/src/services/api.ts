import { clearSession, getSession } from './session'

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api')

export function imageUrl(filename: string): string {
    return `${API_URL.replace(/\/api\/?$/, '')}/images/${encodeURIComponent(filename)}`
}

export function assetUrl(path: string): string {
    if (/^https?:\/\//.test(path)) return path
    return `${API_URL.replace(/\/api\/?$/, '')}${path.startsWith('/') ? '' : '/'}${path}`
}

export async function apiFetch<T>(
    endpoint: string,
    options: RequestInit = {},
    asGuest = false
): Promise<T> {
    const headers = new Headers(options.headers)

    const session = getSession()
    const authenticated = !asGuest && !headers.has('Authorization') && !!session
    if (authenticated) headers.set('Authorization', `Bearer ${session.token}`)

    const response = await fetch(`${API_URL}${endpoint}`, { ...options, headers, })

    if (!response.ok) {
        if (response.status === 401 && authenticated) clearSession()
        const body = await response.json().catch(() => null)
        const message = typeof body?.message === 'string' ? body.message : null
        throw new Error(response.status === 401 ?
            'Correo o contraseña incorrectos. Vuelve a iniciar sesión.'
            : message || `No se pudo completar la petición (${response.status}).`);
    }

    const text = await response.text();
    if (!text) return undefined as T;

    return JSON.parse(text) as T;
}
