import { useState } from 'react'
import type { FormEvent } from 'react'
import Button from '../../../components/ui/Button'
import { Field, SelectInput, TextInput } from '../../../components/ui/FormField'
import { invitationErrorText, invitationService } from '../../invitations/services/invitationService'
import type { Role } from '../../roles/services/roleService'
import { PEOPLE_ROLE_LABELS } from '../services/access'
import Notice from './Notice'

interface InviteFormProps {
    roles: Role[]
    disabled: boolean
    canInviteTeachers: boolean
    onCreated: () => Promise<void>
}

type InviteErrors = Partial<Record<'email' | 'role', string>>

const DELEGATED = ['Revisar kits', 'Moderar el foro', 'Invitar alumnado']
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function InviteForm({ roles, disabled, canInviteTeachers, onCreated }: InviteFormProps) {
    const [email, setEmail] = useState('')
    const [roleName, setRoleName] = useState('student')
    const [delegated, setDelegated] = useState<string[]>([])
    const [errors, setErrors] = useState<InviteErrors>({})
    const [saving, setSaving] = useState(false)
    const [serverError, setServerError] = useState('')
    const [code, setCode] = useState('')
    const [message, setMessage] = useState('')
    const [copied, setCopied] = useState(false)
    const invitableRoles = canInviteTeachers ? ['teacher', 'student'] : ['student']
    const selectedRole = canInviteTeachers ? roleName : 'student'
    const isTeacher = selectedRole === 'teacher'

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const role = roles.find(item => item.name === selectedRole)
        const found: InviteErrors = {}
        if (!EMAIL_PATTERN.test(email.trim())) found.email = 'Escribe un correo electrónico válido, por ejemplo nombre@centro.es.'
        if (canInviteTeachers && !role) found.role = 'Elige el rol que tendrá la persona invitada.'
        setErrors(found)
        const first = (['email', 'role'] as const).find(key => found[key])
        if (first) {
            document.getElementById(`invitacion-${first}`)?.focus()
            return
        }
        setSaving(true)
        setServerError('')
        setMessage('')
        setCode('')
        setCopied(false)
        try {
            const invitation = await invitationService.create({ email: email.trim(), roleId: role?.id })
            setCode(invitation.code)
            setMessage(`Invitación generada para ${invitation.email} (${PEOPLE_ROLE_LABELS[selectedRole]}). Entrega este código a la persona invitada: no se volverá a mostrar y no se ha enviado ningún correo.`)
            setEmail('')
            setDelegated([])
            await onCreated()
        } catch (error) {
            setServerError(invitationErrorText(error, 'No se pudo generar la invitación. Revisa los datos e inténtalo de nuevo.'))
        } finally {
            setSaving(false)
        }
    }

    async function copyCode() {
        try {
            await navigator.clipboard.writeText(code)
            setCopied(true)
        } catch {
            setCopied(false)
        }
    }

    function toggle(permission: string) {
        setDelegated(current => current.includes(permission) ? current.filter(item => item !== permission) : [...current, permission])
    }

    function control(key: keyof InviteErrors) {
        return { id: `invitacion-${key}`, hasError: !!errors[key], describedBy: `invitacion-${key}-message` }
    }

    return (
        <section aria-labelledby="invitacion-titulo" className="flex flex-col gap-4 rounded-lg border border-border-default bg-surface-default p-6">
            <h2 id="invitacion-titulo" className="text-subtitle font-semibold text-text-heading lg:text-h3">Invitar a una persona</h2>
            <Notice tone="info">
                No hay registro público. La persona invitada no elige su rol: lo asigna Administración (Profesorado) o el profesorado con permiso delegado (Alumnado colaborador).
            </Notice>
            <form noValidate onSubmit={event => void submit(event)} className="flex flex-col gap-4">
                <div className="grid gap-4 lg:grid-cols-2">
                    <Field id="invitacion-email" label="Correo electrónico *" hint="Solo para generar el código. No se envía ningún correo real." error={errors.email}>
                        <TextInput {...control('email')} type="email" value={email} autoComplete="off" onChange={event => setEmail(event.target.value)} />
                    </Field>
                    <Field id="invitacion-role" label="Rol asignado *" hint={canInviteTeachers ? 'Lo fija quien invita; no es editable por la persona invitada.' : 'Como docente solo puedes invitar a Alumnado colaborador.'} error={errors.role}>
                        <SelectInput {...control('role')} value={selectedRole} disabled={!canInviteTeachers} onChange={event => setRoleName(event.target.value)}>
                            {invitableRoles.map(item => <option key={item} value={item}>{PEOPLE_ROLE_LABELS[item]}</option>)}
                        </SelectInput>
                    </Field>
                </div>
                {canInviteTeachers && (
                    <fieldset disabled={!isTeacher} className="flex flex-col gap-2">
                        <legend className="mb-2 text-body-sm font-semibold text-text-primary">Permisos delegados (solo para Profesorado)</legend>
                        <div className="flex flex-col gap-x-6 sm:flex-row sm:flex-wrap">
                            {DELEGATED.map(permission => (
                                <label key={permission} className={`flex min-h-11 items-center gap-3 text-body sm:w-[200px] ${isTeacher ? 'text-text-primary' : 'text-state-disabled-text'}`}>
                                    <input
                                        type="checkbox"
                                        checked={isTeacher && delegated.includes(permission)}
                                        onChange={() => toggle(permission)}
                                        className="size-5 shrink-0 accent-action-primary"
                                    />
                                    {permission}
                                </label>
                            ))}
                        </div>
                        <p className="text-caption text-text-secondary">
                            {isTeacher ? 'Los permisos se conceden por rol a todo el Profesorado (role-permissions en el servidor), no a cada persona.' : 'Solo se pueden delegar permisos al invitar a Profesorado.'}
                        </p>
                    </fieldset>
                )}
                {serverError && <p role="alert" className="text-body-sm text-state-error">⚠ {serverError}</p>}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <Button type="submit" disabled={saving || disabled} className="w-full sm:w-auto">{saving ? 'Generando invitación…' : 'Generar invitación'}</Button>
                </div>
                <div role="status" aria-live="polite">
                    {code && (
                        <div className="flex flex-col gap-2 rounded-md border-l-4 border-state-success bg-state-success-surface px-4 py-3">
                            <p className="text-body-sm text-text-primary">{message}</p>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                <span className="text-body-sm font-semibold text-text-primary">Código de invitación:</span>
                                <strong className="font-mono text-subtitle font-bold tracking-wider text-text-heading select-all">{code}</strong>
                                <Button variant="tertiary" onClick={() => void copyCode()}>{copied ? 'Código copiado' : 'Copiar código'}</Button>
                            </div>
                        </div>
                    )}
                </div>
            </form>
        </section>
    )
}
