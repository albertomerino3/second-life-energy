import { useCallback, useEffect, useState } from 'react'
import type { InvitationPayload, Invitation } from '../types/invitation'
import { invitationService } from '../services/invitationService'

export function useInvitations() {
    const [invitations, setInvitations] = useState<Invitation[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [loadedAt, setLoadedAt] = useState(0)

    const loadInvitations = useCallback(() => invitationService.getAll()
        .then(data => {
            setInvitations(data)
            setLoadedAt(Date.now())
            setError(null)
        })
        .catch(() => setError('No se pudieron cargar las invitaciones.'))
        .finally(() => setLoading(false)), [])

    useEffect(() => { void loadInvitations() }, [loadInvitations])

    const reload = useCallback(() => {
        setLoading(true)
        setError(null)
        return loadInvitations()
    }, [loadInvitations])

    async function saveInvitation(id: number | null, payload: InvitationPayload): Promise<string | null> {
        let code: string | null = null
        if (id === null) code = (await invitationService.create(payload)).code
        else await invitationService.update(id, payload)
        await loadInvitations()
        return code
    }

    async function deleteInvitation(id: number) {
        await invitationService.remove(id)
        setInvitations(previous => previous.filter(invitation => invitation.id !== id))
        await loadInvitations()
    }

    return { invitations, loading, error, loadedAt, reload, saveInvitation, deleteInvitation }
}
