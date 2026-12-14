import { useRef, useState } from 'react'
import Button from '../../../components/ui/Button'
import Dialog from '../../../components/ui/Dialog'
import type { Invitation } from '../types/invitation'

interface InvitationDeleteModalProps {
    invitation: Invitation
    onConfirm: () => Promise<void>
    onClose: () => void
}

function InvitationDeleteModal({ invitation, onConfirm, onClose }: InvitationDeleteModalProps) {
    const submitting = useRef(false)
    const [deleting, setDeleting] = useState(false)
    const [error, setError] = useState('')

    async function confirm() {
        if (submitting.current) return
        submitting.current = true
        setDeleting(true)
        setError('')
        try {
            await onConfirm()
            onClose()
        } catch {
            setError('No se pudo eliminar la invitación. Inténtalo de nuevo.')
            submitting.current = false
            setDeleting(false)
        }
    }

    return (
        <Dialog open title="Eliminar invitación" onClose={() => { if (!deleting) onClose() }}
            footer={<>
                <Button variant="secondary" disabled={deleting} onClick={onClose}>Cancelar</Button>
                <Button variant="destructive" disabled={deleting} onClick={() => void confirm()}>
                    {deleting ? 'Eliminando…' : 'Eliminar'}
                </Button>
            </>}>
            <div aria-busy={deleting} className="flex flex-col gap-4">
                <p className="text-body text-text-primary [overflow-wrap:anywhere]">
                    ¿Quieres eliminar la invitación de <strong className="font-semibold">{invitation.email}</strong>? Esta acción no se puede deshacer.
                </p>
                {error && <p role="alert" className="rounded-md border-l-4 border-state-error bg-state-error-surface px-4 py-3 text-body-sm text-text-primary">
                    <span aria-hidden="true">⚠ </span>{error}
                </p>}
            </div>
        </Dialog>
    )
}

export default InvitationDeleteModal
