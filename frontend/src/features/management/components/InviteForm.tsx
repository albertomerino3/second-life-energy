import { useState } from 'react'
import type { FormEvent } from 'react'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import { Field, SelectInput, TextInput } from '../../../components/ui/FormField'
import { invitationService } from '../../invitations/services/invitationService'
import type { Role } from '../../roles/services/roleService'
import { PEOPLE_ROLE_LABELS } from '../services/access'
import Notice from './Notice'

interface InviteFormProps {
    roles: Role[]
    disabled: boolean
    onCreated: () => Promise<void>
}

type InviteErrors = Partial<Record<'name' | 'email' | 'role', string>>

const INVITABLE_ROLES = ['teacher', 'student']
const DELEGATED = ['Revisar kits', 'Moderar el foro', 'Invitar alumnado']
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function InviteForm({ roles, disabled, onCreated }: InviteFormProps) {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [roleName, setRoleName] = useState('student')
    const [delegated, setDelegated] = useState<string[]>([])
    const [errors, setErrors] = useState<InviteErrors>({})
    const [saving, setSaving] = useState(false)
    const [serverError, setServerError] = useState('')
    const [code, setCode] = useState('')
    const [message, setMessage] = useState('')
    const isTeacher = roleName === 'teacher'

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const role = roles.find(item => item.name === roleName)
        const found: InviteErrors = {}
        if (!name.trim()) found.name = 'Escribe el nombre de la persona invitada.'
        if (!EMAIL_PATTERN.test(email.trim())) found.email = 'Escribe un correo electrónico válido, por ejemplo nombre@centro.es.'
        if (!role) found.role = 'Elige el rol que tendrá la persona invitada.'
        setErrors(found)
        const first = (['name', 'email', 'role'] as const).find(key => found[key])
        if (first || !role) {
            if (first) document.getElementById(`invitacion-${first}`)?.focus()
            return
        }
        setSaving(true)
        setServerError('')
        setMessage('')
        try {
            const invitation = await invitationService.create({ roleId: role.id, email: email.trim() })
            const generated = `SIM-INV-${String(invitation.id).padStart(4, '0')}`
            setCode(generated)
            setMessage(`Invitación generada para ${name.trim()} (${email.trim()}). Código: ${generated}. No se ha enviado ningún correo.`)
            setName('')
            setEmail('')
            setDelegated([])
            await onCreated()
        } catch (error) {
            setServerError(error instanceof Error ? error.message : 'No se pudo generar la invitación.')
        } finally {
            setSaving(false)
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
                <div className="grid gap-4 lg:grid-cols-3">
                    <Field id="invitacion-name" label="Nombre *" hint="Se mostrará en el foro. Usa solo el nombre de pila." error={errors.name}>
                        <TextInput {...control('name')} value={name} autoComplete="off" onChange={event => setName(event.target.value)} />
                    </Field>
                    <Field id="invitacion-email" label="Correo electrónico *" hint="Solo para generar el código. No se envía ningún correo real." error={errors.email}>
                        <TextInput {...control('email')} type="email" value={email} autoComplete="off" onChange={event => setEmail(event.target.value)} />
                    </Field>
                    <Field id="invitacion-role" label="Rol asignado *" hint="Lo fija quien invita; no es editable por la persona invitada." error={errors.role}>
                        <SelectInput {...control('role')} value={roleName} onChange={event => setRoleName(event.target.value)}>
                            {INVITABLE_ROLES.map(item => <option key={item} value={item}>{PEOPLE_ROLE_LABELS[item]}</option>)}
                        </SelectInput>
                    </Field>
                </div>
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
                        {isTeacher ? 'Simulación: los permisos delegados no se guardan en el servidor.' : 'Solo se pueden delegar permisos al invitar a Profesorado.'}
                    </p>
                </fieldset>
                {serverError && <p role="alert" className="text-body-sm text-state-error">⚠ {serverError}</p>}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <Button type="submit" disabled={saving || disabled} className="w-full sm:w-auto">Generar invitación (simulación)</Button>
                    {code && <Badge variant="simulacion">Código: {code}</Badge>}
                    <p role="status" aria-live="polite" className="text-body-sm text-state-success">{message}</p>
                </div>
            </form>
        </section>
    )
}
