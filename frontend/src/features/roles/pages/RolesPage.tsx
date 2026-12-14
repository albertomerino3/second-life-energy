import { useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import Button from '../../../components/ui/Button'
import DeleteButton from '../../../components/ui/DeleteButton'
import Dialog from '../../../components/ui/Dialog'
import { Field, TextArea, TextInput } from '../../../components/ui/FormField'
import ListState from '../../../components/ui/ListState'
import { roleLabel } from '../components/roleLabels'
import { useRoles } from '../hooks/useRoles'
import { roleService } from '../services/roleService'
import type { Role } from '../services/roleService'

function RoleDialog({ role, remove, onClose, onSaved }: {
    role: Role | null; remove: boolean; onClose: () => void; onSaved: () => Promise<void>
}) {
    const formId = useId()
    const [name, setName] = useState(role?.name ?? '')
    const [description, setDescription] = useState(role?.description ?? '')
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')
    const submitting = useRef(false)

    async function submit(event: FormEvent) {
        event.preventDefault()
        if (submitting.current) return
        if (!remove && (!name.trim() || name.trim().length > 100 || description.trim().length > 255)) {
            setError('Escribe un nombre de 1 a 100 caracteres y una descripción de 255 como máximo.')
            return
        }
        submitting.current = true
        setBusy(true)
        setError('')
        const payload = { name: name.trim(), description: description.trim() || null }
        try {
            if (remove && role) await roleService.remove(role.id)
            else if (role) await roleService.update(role.id, payload)
            else await roleService.create(payload)
        } catch {
            setError(remove
                ? 'No se pudo eliminar el rol. Comprueba que no tenga usuarios ni invitaciones asociados.'
                : 'No se pudo guardar el rol. Comprueba que el nombre no esté repetido e inténtalo de nuevo.')
            submitting.current = false
            setBusy(false)
            return
        }
        await onSaved()
        onClose()
    }

    return <Dialog open size={remove ? 'sm' : 'md'} title={remove ? 'Eliminar rol' : role ? 'Editar rol' : 'Nuevo rol'}
        onClose={() => { if (!busy) onClose() }}
        footer={<>
            <Button variant="secondary" disabled={busy} onClick={onClose}>Cancelar</Button>
            <Button type="submit" form={formId} variant={remove ? 'destructive' : 'primary'} disabled={busy}>
                {busy ? (remove ? 'Eliminando…' : 'Guardando…') : remove ? 'Eliminar' : role ? 'Guardar cambios' : 'Crear rol'}
            </Button>
        </>}>
        <form id={formId} onSubmit={submit} aria-busy={busy} className="flex flex-col gap-4">
            {remove
                ? <p className="text-body text-text-primary [overflow-wrap:anywhere]">
                    ¿Quieres eliminar el rol <strong className="font-semibold">{role?.name}</strong>? Esta acción no se puede deshacer.
                </p>
                : <>
                    <Field id={`${formId}-name`} label="Nombre *" hint="Identificador interno, por ejemplo teacher.">
                        <TextInput id={`${formId}-name`} required maxLength={100} pattern=".*\S.*" value={name} disabled={busy}
                            describedBy={`${formId}-name-message`}
                            onChange={event => setName(event.target.value)} />
                    </Field>
                    <Field id={`${formId}-description`} label="Descripción (opcional)" hint="Máximo 255 caracteres.">
                        <TextArea id={`${formId}-description`} rows={3} maxLength={255} value={description} disabled={busy}
                            describedBy={`${formId}-description-message`}
                            onChange={event => setDescription(event.target.value)} />
                    </Field>
                </>}
            {error && <p role="alert" className="rounded-md border-l-4 border-state-error bg-state-error-surface px-4 py-3 text-body-sm text-text-primary">
                <span aria-hidden="true">⚠ </span>{error}
            </p>}
        </form>
    </Dialog>
}

export default function RolesPage() {
    const titleId = useId()
    const { roles, loading, error, reload } = useRoles()
    const [dialog, setDialog] = useState<{ role: Role | null; remove: boolean } | null>(null)

    return <section aria-labelledby={titleId} className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-col gap-1">
                <h2 id={titleId} className="text-h3 font-semibold text-text-heading">Roles</h2>
                <p className="text-body-sm text-text-secondary">Roles que se pueden asignar a las cuentas y a las invitaciones.</p>
            </div>
            <Button disabled={loading} onClick={() => setDialog({ role: null, remove: false })} className="w-full shrink-0 sm:w-auto">Nuevo rol</Button>
        </div>
        {loading ? <ListState state="loading" loadingText="Cargando roles…" />
            : error ? <ListState state="error" title="No se pudieron cargar los roles" onAction={() => void reload()} />
                : roles.length === 0 ? <ListState state="empty" title="Todavía no hay roles"
                    message="Crea un rol para poder enviar invitaciones."
                    actionLabel="Nuevo rol" onAction={() => setDialog({ role: null, remove: false })} />
                    : <ul aria-label="Roles" className="overflow-hidden rounded-lg border border-border-default bg-surface-default">
                        {roles.map(role => <li key={role.id}
                            className="flex flex-col gap-3 border-t border-border-default px-4 py-4 first:border-t-0 sm:flex-row sm:items-center sm:gap-4 lg:px-6">
                            <div className="flex min-w-0 flex-1 flex-col gap-1">
                                <h3 className="text-label font-semibold text-text-primary [overflow-wrap:anywhere]">{roleLabel(role.name)}</h3>
                                <p className="text-body-sm text-text-secondary [overflow-wrap:anywhere]">
                                    Identificador: {role.name}{role.description && ` · ${role.description}`}
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                                <Button variant="tertiary" aria-label={`Editar el rol ${role.name}`} onClick={() => setDialog({ role, remove: false })}>Editar</Button>
                                <DeleteButton aria-label={`Eliminar el rol ${role.name}`} onClick={() => setDialog({ role, remove: true })} />
                            </div>
                        </li>)}
                    </ul>}
        {dialog && <RoleDialog {...dialog} onClose={() => setDialog(null)} onSaved={reload} />}
    </section>
}
