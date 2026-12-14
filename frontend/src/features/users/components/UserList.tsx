import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import DeleteButton from '../../../components/ui/DeleteButton'
import { imageUrl } from '../../../services/api'
import { roleLabel } from '../../roles/components/roleLabels'
import type { User } from '../types/user'

export default function UserList({ users, onEdit, onDelete }: {
    users: User[]
    onEdit: (user: User) => void
    onDelete: (user: User) => void
}) {
    return <ul aria-label="Personas usuarias" className="overflow-hidden rounded-lg border border-border-default bg-surface-default">
        {users.map(user => {
            const roles = user.roles?.map(role => roleLabel(role.name)).join(', ') || 'Sin rol'
            return <li key={user.id}
                className="flex flex-col gap-3 border-t border-border-default px-4 py-4 first:border-t-0 sm:flex-row sm:items-center sm:gap-4 lg:px-6">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                    {user.filename
                        ? <img src={imageUrl(user.filename)} alt="" loading="lazy" width={40} height={40}
                            className="size-10 shrink-0 rounded-full border border-border-default object-cover" />
                        : <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-action-primary text-body-sm font-semibold text-text-inverse">
                            {user.name.charAt(0).toUpperCase()}
                        </span>}
                    <div className="flex min-w-0 flex-col gap-1">
                        <h3 className="text-label font-semibold text-text-primary [overflow-wrap:anywhere]">{user.name}</h3>
                        <p className="text-body-sm text-text-secondary [overflow-wrap:anywhere]">
                            {user.email} · {roles}
                            {user.createdAt && ` · Alta el ${new Date(user.createdAt).toLocaleDateString('es-ES')}`}
                        </p>
                    </div>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <Badge variant={user.isActive ? 'disponible' : 'agotado'}>{user.isActive ? 'Activa' : 'Inactiva'}</Badge>
                    <Button variant="tertiary" aria-label={`Editar ${user.name}`} onClick={() => onEdit(user)}>Editar</Button>
                    <DeleteButton aria-label={`Eliminar ${user.name}`} onClick={() => onDelete(user)} />
                </div>
            </li>
        })}
    </ul>
}
