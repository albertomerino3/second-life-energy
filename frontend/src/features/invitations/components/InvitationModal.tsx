import { useState } from 'react'
import Dialog from '../../../components/ui/Dialog'
import type { Invitation, InvitationPayload } from '../types/invitation'
import InvitationForm from './InvitationForm'

interface InvitationModalProps {
    invitation: Invitation | null
    onSave: (payload: InvitationPayload) => Promise<void>
    onClose: () => void
}

function InvitationModal({ invitation, onSave, onClose }: InvitationModalProps) {
    const [saving, setSaving] = useState(false)

    return (
        <Dialog open size="md" title={invitation ? 'Editar invitación' : 'Nueva invitación'}
            onClose={() => { if (!saving) onClose() }}>
            <InvitationForm invitation={invitation} onSave={onSave} onCancel={onClose}
                onSavingChange={setSaving} />
        </Dialog>
    )
}

export default InvitationModal
