import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import Dialog from '../../../components/ui/Dialog'
import ListState from '../../../components/ui/ListState'
import { buttonClasses } from '../../../components/ui/buttonClasses'
import { useSession } from '../../../hooks/useSession'
import { apiFetch } from '../../../services/api'
import { invitationService } from '../../invitations/services/invitationService'
import type { Invitation } from '../../invitations/types/invitation'
import { roleService } from '../../roles/services/roleService'
import type { Role } from '../../roles/services/roleService'
import { userService } from '../../users/services/userService'
import type { User } from '../../users/types/user'
import InviteForm from '../components/InviteForm'
import { PEOPLE_ROLE_LABELS, formatDate } from '../services/access'

type InvitationState = 'pending' | 'expired' | 'used'

const STATE_ORDER: Record<InvitationState, number> = { pending: 0, expired: 1, used: 2 }

function invitationState(invitation: Invitation): InvitationState {
    if (invitation.usedAt) return 'used'
    return new Date(invitation.expiresAt).getTime() > Date.now() ? 'pending' : 'expired'
}

function roleLabel(name?: string) {
    return name ? PEOPLE_ROLE_LABELS[name] ?? name : 'Sin rol'
}

function invitationMeta(invitation: Invitation, state: InvitationState) {
    const parts = [roleLabel(invitation.role)]
    if (invitation.invitedBy) parts.push(`invitada por ${invitation.invitedBy.name}`)
    if (state === 'pending') parts.push(`invitación pendiente · caduca el ${formatDate(invitation.expiresAt)}`)
    if (state === 'expired') parts.push(`invitación caducada el ${formatDate(invitation.expiresAt)}`)
    if (state === 'used') parts.push(`invitación aceptada el ${formatDate(invitation.usedAt)}`)
    return parts.join(' · ')
}

function InvitationBadge({ state }: { state: InvitationState }) {
    if (state === 'pending') return <Badge variant="simulacion">Pendiente</Badge>
    if (state === 'expired') return <Badge variant="agotado">Caducada</Badge>
    return <Badge variant="disponible">Aceptada</Badge>
}

function errorText(error: unknown) {
    return error instanceof Error ? error.message : 'No se pudo completar la acción.'
}

const rowClasses = 'flex flex-col items-start gap-4 border-t border-border-default px-6 py-4 first:border-t-0 lg:flex-row lg:items-center'

export default function UsersInvitationsPage() {
    const session = useSession()
    const isAdmin = session?.role === 'admin'
    const [users, setUsers] = useState<User[]>([])
    const [invitations, setInvitations] = useState<Invitation[]>([])
    const [roles, setRoles] = useState<Role[]>([])
    const [counts, setCounts] = useState<{ resources: number; kits: number; messages: number } | null>(null)
    const [state, setState] = useState<'loading' | 'error' | 'ready'>('loading')
    const [busyId, setBusyId] = useState<string | null>(null)
    const [actionError, setActionError] = useState('')
    const [message, setMessage] = useState('')
    const [toRemove, setToRemove] = useState<Invitation | null>(null)
    const messageRef = useRef<HTMLParagraphElement>(null)

    const refresh = useCallback(() => Promise.all([
        isAdmin ? userService.getAll() : Promise.resolve([]),
        invitationService.getAll(),
        isAdmin ? roleService.getAll() : Promise.resolve([]),
    ]).then(([userList, invitationList, roleList]) => {
        setUsers(userList)
        setInvitations(invitationList)
        setRoles(roleList)
        setState('ready')
    }), [isAdmin])

    const load = useCallback(() => {
        setState('loading')
        refresh().catch(() => setState('error'))
    }, [refresh])

    useEffect(() => {
        refresh().catch(() => setState('error'))
        if (!isAdmin) return
        Promise.all([
            apiFetch<unknown[]>('/resources', { method: 'GET' }),
            apiFetch<unknown[]>('/articles?type=kit', { method: 'GET' }),
            apiFetch<unknown[]>('/questions', { method: 'GET' }),
            apiFetch<unknown[]>('/answers', { method: 'GET' }),
        ])
            .then(([resources, kits, questions, answers]) => setCounts({ resources: resources.length, kits: kits.length, messages: questions.length + answers.length }))
            .catch(() => setCounts(null))
    }, [refresh, isAdmin])

    if (!session) return null

    const sortedInvitations = invitations
        .map(invitation => ({ invitation, state: invitationState(invitation) }))
        .sort((a, b) => STATE_ORDER[a.state] - STATE_ORDER[b.state] || b.invitation.id - a.invitation.id)

    function announce(text: string) {
        setMessage(text)
        window.setTimeout(() => messageRef.current?.focus())
    }

    async function toggleActive(user: User) {
        setBusyId(`user-${user.id}`)
        setActionError('')
        try {
            await userService.update(user.id, { name: user.name, email: user.email, isActive: !user.isActive })
            announce(user.isActive ? `${user.name} se ha desactivado.` : `${user.name} se ha activado.`)
            await refresh()
        } catch (error) {
            setActionError(errorText(error))
        } finally {
            setBusyId(null)
        }
    }

    async function confirmRemove() {
        if (!toRemove) return
        const invitation = toRemove
        setBusyId(`invitation-${invitation.id}`)
        setActionError('')
        try {
            await invitationService.remove(invitation.id)
            setToRemove(null)
            announce(`La invitación de ${invitation.email} se ha anulado.`)
            await refresh()
        } catch (error) {
            setToRemove(null)
            setActionError(errorText(error))
        } finally {
            setBusyId(null)
        }
    }

    return (
        <>
            <InviteForm roles={roles} disabled={state !== 'ready'} canInviteTeachers={isAdmin} onCreated={refresh} />

            <section aria-labelledby="personas-titulo" className="flex flex-col gap-4">
                <h2 id="personas-titulo" className="sr-only">Personas usuarias e invitaciones</h2>
                <p ref={messageRef} tabIndex={-1} role="status" aria-live="polite" className="text-body-sm text-state-success outline-none empty:hidden">{message}</p>
                {actionError && <p role="alert" className="text-body-sm text-state-error">⚠ {actionError}</p>}
                {state === 'loading' && <ListState state="loading" loadingText="Cargando personas usuarias e invitaciones…" />}
                {state === 'error' && <ListState state="error" title={isAdmin ? 'No se pudieron cargar las personas usuarias' : 'No se pudieron cargar tus invitaciones'} onAction={load} />}
                {state === 'ready' && users.length + invitations.length === 0 && (
                    isAdmin
                        ? <ListState state="empty" title="Todavía no hay personas usuarias" message="Genera una invitación para dar acceso a Profesorado o Alumnado colaborador." />
                        : <ListState state="empty" title="Todavía no has generado invitaciones" message="Genera una invitación para dar acceso a Alumnado colaborador." />
                )}
                {state === 'ready' && users.length + invitations.length > 0 && (
                    <ul aria-labelledby="personas-titulo" className="overflow-hidden rounded-lg border border-border-default bg-surface-default">
                        {users.map(user => {
                            const self = user.id === session.userId
                            const busy = busyId === `user-${user.id}`
                            return (
                                <li key={`user-${user.id}`} className={rowClasses}>
                                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                                        <h3 className="text-label font-semibold text-text-primary">{user.name}</h3>
                                        <p className="text-body-sm break-words text-text-secondary">
                                            {user.roles?.length ? user.roles.map(role => roleLabel(role.name)).join(', ') : 'Sin rol'} · {user.email}{self ? ' · tu cuenta' : ''}
                                        </p>
                                    </div>
                                    {user.isActive ? <Badge variant="disponible">Activa</Badge> : <Badge variant="agotado">Inactiva</Badge>}
                                    <div className="flex flex-wrap gap-2">
                                        <Link to="/gestion/global/roles" aria-label={`Editar permisos de ${user.name}`} className={buttonClasses('tertiary')}>Editar permisos</Link>
                                        {!self && (
                                            <Button variant="tertiary" disabled={busy} aria-label={`${user.isActive ? 'Desactivar' : 'Activar'} a ${user.name}`} onClick={() => void toggleActive(user)}>
                                                {user.isActive ? 'Desactivar' : 'Activar'}
                                            </Button>
                                        )}
                                    </div>
                                </li>
                            )
                        })}
                        {sortedInvitations.map(({ invitation, state: invitationStatus }) => (
                            <li key={`invitation-${invitation.id}`} className={rowClasses}>
                                <div className="flex min-w-0 flex-1 flex-col gap-1">
                                    <h3 className="text-label font-semibold break-words text-text-primary">{invitation.email}</h3>
                                    <p className="text-body-sm text-text-secondary">{invitationMeta(invitation, invitationStatus)}</p>
                                </div>
                                <InvitationBadge state={invitationStatus} />
                                {isAdmin && invitationStatus !== 'used' && (
                                    <Button
                                        variant="tertiary"
                                        disabled={busyId === `invitation-${invitation.id}`}
                                        aria-label={`${invitationStatus === 'pending' ? 'Anular' : 'Eliminar'} la invitación de ${invitation.email}`}
                                        onClick={() => setToRemove(invitation)}
                                    >
                                        {invitationStatus === 'pending' ? 'Anular' : 'Eliminar'}
                                    </Button>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            {isAdmin && <section aria-labelledby="gestion-global-titulo" className="flex flex-col items-start gap-4 rounded-lg border border-border-default bg-surface-default p-6">
                <h2 id="gestion-global-titulo" className="text-subtitle font-semibold text-text-heading lg:text-h3">Gestión global de contenidos</h2>
                <p className="text-body text-text-primary">
                    {counts && `${counts.resources} recursos · ${counts.kits} kits · ${counts.messages} mensajes del foro. `}
                    Administración puede editar, retirar o restaurar cualquier contenido; la autoría original se mantiene siempre.
                </p>
                <Link to="/gestion/global" className={buttonClasses('secondary', 'w-full sm:w-auto')}>Ver todos los contenidos</Link>
            </section>}

            <Dialog
                title="Anular invitación"
                open={!!toRemove}
                onClose={() => setToRemove(null)}
                footer={(
                    <>
                        <Button variant="secondary" onClick={() => setToRemove(null)} disabled={!!busyId}>Cancelar</Button>
                        <Button variant="destructive" onClick={() => void confirmRemove()} disabled={!!busyId}>Anular invitación</Button>
                    </>
                )}
            >
                <p className="text-body text-text-primary">
                    Se eliminará la invitación de {toRemove?.email}. El código dejará de servir y esta acción no se puede deshacer.
                </p>
            </Dialog>
        </>
    )
}
