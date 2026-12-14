import { useEffect, useSyncExternalStore } from 'react'
import { clearSession, getSessionSnapshot, subscribeSession } from '../services/session'

export function useSession() {
    const session = useSyncExternalStore(subscribeSession, getSessionSnapshot)
    useEffect(() => {
        if (!session) return
        const timeout = window.setTimeout(clearSession, Math.max(0, session.expiresAt - Date.now()))
        return () => window.clearTimeout(timeout)
    }, [session])
    return session
}
