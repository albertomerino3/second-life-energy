import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import DeleteButton from '../../../components/ui/DeleteButton'
import { roleLabel } from '../../roles/components/roleLabels'
import type { Invitation } from '../types/invitation'

interface InvitationRowProps {
    invitation: Invitation
    now: number
    onEdit?: (id: number) => void
    onDelete?: (id: number) => void
}

function InvitationRow({ invitation, now, onEdit, onDelete }: InvitationRowProps) {
    const expiresAt = new Date(invitation.expiresAt)
    const expired = expiresAt.getTime() < now
    const date = expiresAt.toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })

    return (
        <li className="flex flex-col gap-3 border-t border-border-default px-4 py-4 first:border-t-0 sm:flex-row sm:items-center sm:gap-4 lg:px-6">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
                <h3 className="text-label font-semibold text-text-primary [overflow-wrap:anywhere]">{invitation.email}</h3>
                <p className="text-body-sm text-text-secondary [overflow-wrap:anywhere]">
                    {roleLabel(invitation.role)} · {invitation.usedAt
                        ? `Aceptada el ${new Date(invitation.usedAt).toLocaleDateString('es-ES')}`
                        : `${expired ? 'Caducó' : 'Caduca'} el ${date}`}
                </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                {invitation.usedAt
                    ? <Badge variant="disponible">Aceptada</Badge>
                    : expired ? <Badge variant="agotado">Caducada</Badge>
                        : <Badge variant="simulacion">Pendiente</Badge>}
                {onEdit && !invitation.usedAt && <Button variant="tertiary"
                    aria-label={`Editar la invitación de ${invitation.email}`}
                    onClick={() => onEdit(invitation.id)}>Editar</Button>}
                {onDelete && <DeleteButton
                    aria-label={`Eliminar la invitación de ${invitation.email}`}
                    onClick={() => onDelete(invitation.id)} />}
            </div>
        </li>
    )
}

export default InvitationRow
