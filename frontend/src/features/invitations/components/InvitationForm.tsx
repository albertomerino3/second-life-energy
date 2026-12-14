import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import Button from '../../../components/ui/Button'
import { invitationErrorText } from '../services/invitationService'
import type { Invitation, InvitationPayload } from '../types/invitation'
import InvitationFormFields from './InvitationFormFields'
import type { InvitationFormValues } from './InvitationFormFields'
import { useRoles } from '../../roles/hooks/useRoles'

interface InvitationFormProps {
    invitation: Invitation | null
    onSave: (payload: InvitationPayload) => Promise<void>
    onCancel: () => void
    onSavingChange: (saving: boolean) => void
}

function InvitationForm({ invitation, onSave, onCancel, onSavingChange }: InvitationFormProps) {
    const { roles: allRoles, loading, error: rolesError, reload } = useRoles()
    const roles = allRoles.filter(role => role.name !== 'guest')
    const [values, setValues] = useState<InvitationFormValues>(() => ({
        email: invitation?.email ?? '',
        roleId: invitation ? String(invitation.roleId) : '',
    }))
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const submitting = useRef(false)
    const unavailable = loading || !!rolesError || roles.length === 0

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (submitting.current) return

        const payload: InvitationPayload = {
            email: values.email.trim(),
            roleId: Number(values.roleId),
        }

        if (loading || rolesError || !roles.some(role => role.id === payload.roleId) || !payload.email || payload.email.length > 255) {
            setError('Revisa el correo electrónico y el rol.')
            return
        }

        submitting.current = true
        setSaving(true)
        onSavingChange(true)
        setError(null)
        try {
            await onSave(payload)
        } catch (saveError) {
            setError(invitationErrorText(saveError, 'No se pudo guardar la invitación. Revisa los datos e inténtalo de nuevo.'))
        } finally {
            submitting.current = false
            setSaving(false)
            onSavingChange(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" aria-busy={saving || loading}>
            <p className="rounded-md border-l-4 border-state-info bg-state-info-surface px-4 py-3 text-body-sm text-text-primary">
                No hay registro público. La persona invitada no elige su rol: lo asigna quien la invita.
            </p>
            {loading && <p role="status" className="text-body-sm text-text-secondary">Cargando roles…</p>}
            {rolesError && <div role="alert" className="flex flex-col gap-3 rounded-md border-l-4 border-state-error bg-state-error-surface px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-body-sm text-text-primary"><span aria-hidden="true">⚠ </span>{rolesError}</p>
                <Button variant="secondary" onClick={() => void reload()} className="shrink-0">Reintentar</Button>
            </div>}
            {!loading && !rolesError && roles.length === 0 && <p role="status" className="text-body-sm text-text-secondary">
                No hay roles. Crea uno en la sección Roles antes de guardar una invitación.
            </p>}
            <InvitationFormFields values={values} roles={roles} disabled={saving || unavailable}
                onChange={(field, value) => setValues((previous) => ({ ...previous, [field]: value }))} />
            {error && <p role="alert" className="rounded-md border-l-4 border-state-error bg-state-error-surface px-4 py-3 text-body-sm text-text-primary">
                <span aria-hidden="true">⚠ </span>{error}
            </p>}
            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <Button variant="secondary" disabled={saving} onClick={onCancel}>Cancelar</Button>
                <Button type="submit" disabled={saving || unavailable}>
                    {saving ? 'Guardando…' : invitation ? 'Guardar cambios' : 'Crear invitación'}
                </Button>
            </div>
        </form>
    )
}

export default InvitationForm
