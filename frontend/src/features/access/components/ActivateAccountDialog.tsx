import { useState } from 'react'
import type { FormEvent } from 'react'
import Button from '../../../components/ui/Button'
import Dialog from '../../../components/ui/Dialog'
import { Field, TextInput } from '../../../components/ui/FormField'
import { authService } from '../../auth/services/authService'
import { getPendingInvitation, invitationErrorText, invitationRoleText, setPendingInvitation } from '../services/invitationAccess'
import type { ValidInvitation } from '../services/invitationAccess'
import InvitationCodeForm from './InvitationCodeForm'

interface ActivateAccountDialogProps {
    open: boolean
    onClose: () => void
    onLogin: () => void
}

type Step = 'code' | 'password'

interface AccountErrors {
    name?: string
    password?: string
    confirm?: string
}

function validate(name: string, password: string, confirm: string): AccountErrors {
    const errors: AccountErrors = {}
    if (!name.trim()) errors.name = 'Error: escribe tu nombre.'
    if (!password) errors.password = 'Error: crea una contraseña.'
    else if (password.length < 6) errors.password = 'Error: la contraseña debe tener al menos 6 caracteres.'
    if (!confirm) errors.confirm = 'Error: repite la contraseña.'
    else if (password && confirm !== password) errors.confirm = 'Error: las contraseñas no coinciden.'
    return errors
}

const FIELD_IDS: Record<keyof AccountErrors, string> = {
    name: 'activar-nombre',
    password: 'activar-contrasena',
    confirm: 'activar-confirmar',
}

const linkClasses = 'flex min-h-11 items-center self-start text-left text-label font-semibold text-text-link underline underline-offset-4 hover:text-action-primary-hover'

export default function ActivateAccountDialog({ open, onClose, onLogin }: ActivateAccountDialogProps) {
    const [wasOpen, setWasOpen] = useState(open)
    const [step, setStep] = useState<Step>('code')
    const [invitation, setInvitation] = useState<ValidInvitation | null>(null)
    const [name, setName] = useState('')
    const [password, setPassword] = useState('')
    const [confirm, setConfirm] = useState('')
    const [submitted, setSubmitted] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [serverError, setServerError] = useState('')
    const errors: AccountErrors = submitted ? validate(name, password, confirm) : {}

    if (open !== wasOpen) {
        setWasOpen(open)
        if (open) {
            const pending = getPendingInvitation()
            setInvitation(pending)
            setStep(pending ? 'password' : 'code')
            setName('')
            setPassword('')
            setConfirm('')
            setSubmitted(false)
            setServerError('')
        }
    }

    const close = () => {
        setPendingInvitation(null)
        setPassword('')
        setConfirm('')
        onClose()
    }

    const goToLogin = () => {
        setPendingInvitation(null)
        onLogin()
    }

    const accept = (valid: ValidInvitation) => {
        setInvitation(valid)
        setServerError('')
        setStep('password')
    }

    const submit = async (event: FormEvent) => {
        event.preventDefault()
        if (!invitation || submitting) return
        const found = validate(name, password, confirm)
        setSubmitted(true)
        const first = (['name', 'password', 'confirm'] as const).find(key => found[key])
        if (first) {
            document.getElementById(FIELD_IDS[first])?.focus()
            return
        }
        setSubmitting(true)
        setServerError('')
        try {
            await authService.acceptInvitation({ code: invitation.code, name: name.trim(), password }, invitation.email)
            close()
        } catch (error) {
            setServerError(invitationErrorText(error, 'Error: no se pudo activar la cuenta. Inténtalo de nuevo.'))
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <Dialog title="Activar cuenta" open={open} onClose={close}>
            {step === 'code' && (
                <>
                    <p className="text-body-sm text-text-secondary">Escribe el código de invitación que te ha enviado tu docente o Administración.</p>
                    <InvitationCodeForm id="activar-codigo" onValid={accept} />
                    <button type="button" onClick={goToLogin} className={linkClasses}>¿Ya tienes cuenta? Iniciar sesión</button>
                </>
            )}

            {step === 'password' && invitation && (
                <>
                    <p className="text-body-sm text-text-secondary">Tu invitación es válida. Escribe tu nombre y crea una contraseña para activar la cuenta.</p>
                    <section aria-labelledby="activar-invitacion" className="flex flex-col gap-1 rounded-md border border-border-default bg-bg-page p-4">
                        <h3 id="activar-invitacion" className="text-overline font-bold tracking-[2px] text-text-secondary uppercase">Tu invitación</h3>
                        <dl className="flex flex-col gap-1 text-body-sm">
                            {[
                                ['Correo', invitation.email],
                                ['Rol asignado', invitationRoleText(invitation.role)],
                                ['Código', invitation.code],
                                ['Caduca', `${new Date(invitation.expiresAt).toLocaleDateString('es-ES')} · un solo uso`],
                            ].map(([label, value]) => (
                                <div key={label} className="flex flex-wrap gap-1">
                                    <dt className="text-text-secondary">{label}:</dt>
                                    <dd className="text-text-primary">{value}</dd>
                                </div>
                            ))}
                        </dl>
                        <p className="text-caption text-text-secondary">Estos datos vienen en la invitación y no se pueden cambiar.</p>
                    </section>
                    <form onSubmit={event => void submit(event)} noValidate className="flex flex-col gap-4">
                        <Field id="activar-nombre" label="Nombre *" hint="Se mostrará en el foro. Usa solo el nombre de pila." error={errors.name}>
                            <TextInput id="activar-nombre" autoComplete="given-name" value={name} autoFocus maxLength={150}
                                onChange={event => setName(event.target.value)} required
                                hasError={!!errors.name} describedBy="activar-nombre-message" />
                        </Field>
                        <Field id="activar-contrasena" label="Contraseña *" hint="Mínimo 6 caracteres." error={errors.password}>
                            <TextInput id="activar-contrasena" type="password" autoComplete="new-password" value={password}
                                onChange={event => setPassword(event.target.value)} required minLength={6}
                                hasError={!!errors.password} describedBy="activar-contrasena-message" />
                        </Field>
                        <Field id="activar-confirmar" label="Confirmar contraseña *" hint="Repite la misma contraseña." error={errors.confirm}>
                            <TextInput id="activar-confirmar" type="password" autoComplete="new-password" value={confirm}
                                onChange={event => setConfirm(event.target.value)} required
                                hasError={!!errors.confirm} describedBy="activar-confirmar-message" />
                        </Field>
                        {serverError && <p role="alert" className="text-caption text-state-error">⚠ {serverError}</p>}
                        <Button type="submit" disabled={submitting} className="w-full">{submitting ? 'Activando cuenta…' : 'Activar cuenta'}</Button>
                    </form>
                    <button type="button" onClick={goToLogin} className={linkClasses}>¿Ya tienes cuenta? Iniciar sesión</button>
                </>
            )}
        </Dialog>
    )
}
