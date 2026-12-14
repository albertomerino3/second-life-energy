import type { Invitation } from '../types/invitation'
import InvitationRow from './InvitationRow'

interface InvitationListProps {
    invitations: Invitation[]
    now: number
    onEdit?: (id: number) => void
    onDelete?: (id: number) => void
}

function InvitationList({ invitations, now, onEdit, onDelete }: InvitationListProps) {
    return (
        <ul aria-label="Invitaciones" className="overflow-hidden rounded-lg border border-border-default bg-surface-default">
            {invitations.map(invitation => (
                <InvitationRow key={invitation.id} invitation={invitation} now={now}
                    onEdit={onEdit} onDelete={onDelete} />
            ))}
        </ul>
    )
}

export default InvitationList
