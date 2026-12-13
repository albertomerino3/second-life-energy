import { useState } from 'react'
import type { FormEvent } from 'react'
import Button from '../../../components/ui/Button'
import Dialog from '../../../components/ui/Dialog'
import { Field, TextInput } from '../../../components/ui/FormField'
import { getPendingInvitation, setPendingInvitation } from '../services/invitationDemo'
import type { DemoInvitation } from '../services/invitationDemo'
import InvitationCodeForm from './InvitationCodeForm'

interface ActivateAccountDialogProps {
    open: boolean
    onClose: () => void
    onLogin: () => void
}

type Step = 'code' | 'password' | 'done'

interface PasswordErrors {
    password?: string
    confirm?: string
}

function validate(password: string, confirm: string): PasswordErrors {
    const errors: PasswordErrors = {}
    if (!password) errors.password = 'Error: crea una contraseña.'
    else if (password.length < 6) errors.password = 'Error: la contraseña debe tener al menos 6 caracteres.'
    if (!confirm) errors.confirm = 'Error: repite la contraseña.'
    else if (password && confirm !== password) errors.confirm = 'Error: las contraseñas no coinciden.'
    return errors
}

const linkClasses = 'flex min-h-11 items-center self-start text-left text-label font-semibold text-text-link underline underline-offset-4 hover:text-action-primary-hover'

export default function ActivateAccountDialog({ open, onClose, onLogin }: ActivateAccountDialogProps) {
    const [wasOpen, setWasOpen] = useState(open)
    const [step, setStep] = useState<Step>('code')
    const [invitation, setInvitation] = useState<DemoInvitation | null>(null)
    const [password, setPassword] = useState('')
    const [confirm, setConfirm] = useState('')
    const [submitted, setSubmitted] = useState(false)
    const errors: PasswordErrors = submitted ? validate(password, confirm) : {}

    if (open !== wasOpen) {
        setWasOpen(open)
        if (open) {
            const pending = getPendingInvitation()
            setInvitation(pending)
            setStep(pending ? 'password' : 'code')
            setPassword('')
            setConfirm('')
            setSubmitted(false)
        }
    }

    const close = () => {
        setPendingInvitation(null)
        onClose()
    }

    const goToLogin = () => {
        setPendingInvitation(null)
        onLogin()
    }

    const accept = (valid: DemoInvitation) => {
        setInvitation(valid)
        setStep('password')
    }

    const submit = (event: FormEvent) => {
        event.preventDefault()
        const found = validate(password, confirm)
        setSubmitted(true)
        if (found.password || found.confirm) {
            document.getElementById(found.password ? 'activar-contrasena' : 'activar-confirmar')?.focus()
            return
        }
        setPassword('')
        setConfirm('')
        setSubmitted(false)
        setStep('done')
    }

    return (
        <Dialog title={step === 'done' ? 'Cuenta activada' : 'Activar cuenta'} open={open} onClose={close}>
            {step === 'code' && (
                <>
                    <p className="text-body-sm text-text-secondary">Escribe el código de invitación que te ha enviado tu docente o Administración.</p>
                    <InvitationCodeForm id="activar-codigo" onValid={accept} />
                    <button type="button" onClick={goToLogin} className={linkClasses}>¿Ya tienes cuenta? Iniciar sesión</button>
                </>
            )}

            {step === 'password' && invitation && (
                <>
                    <p className="text-body-sm text-text-secondary">Tu invitación es válida. Solo tienes que crear una contraseña para activar la cuenta.</p>
                    <section aria-labelledby="activar-invitacion" className="flex flex-col gap-1 rounded-md border border-border-default bg-bg-page p-4">
                        <h3 id="activar-invitacion" className="text-overline font-bold tracking-[2px] text-text-secondary uppercase">Tu invitación</h3>
                        <dl className="flex flex-col gap-1 text-body-sm">
                            {[
                                ['Nombre', invitation.name],
                                ['Correo', invitation.email],
                                ['Rol asignado', invitation.roleLabel],
                                ['Código', invitation.code],
                                ['Caduca', `${invitation.expiresOn} · un solo uso`],
                            ].map(([label, value]) => (
                                <div key={label} className="flex flex-wrap gap-1">
                                    <dt className="text-text-secondary">{label}:</dt>
                                    <dd className="text-text-primary">{value}</dd>
                                </div>
                            ))}
                        </dl>
                        <p className="text-caption text-text-secondary">Estos datos vienen en la invitación y no se pueden cambiar.</p>
                    </section>
                    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
                        <Field id="activar-contrasena" label="Contraseña *" hint="Mínimo 6 caracteres." error={errors.password}>
                            <TextInput id="activar-contrasena" type="password" autoComplete="new-password" value={password} autoFocus
                                onChange={event => setPassword(event.target.value)} required minLength={6}
                                hasError={!!errors.password} describedBy="activar-contrasena-message" />
                        </Field>
                        <Field id="activar-confirmar" label="Confirmar contraseña *" hint="Repite la misma contraseña." error={errors.confirm}>
                            <TextInput id="activar-confirmar" type="password" autoComplete="new-password" value={confirm}
                                onChange={event => setConfirm(event.target.value)} required
                                hasError={!!errors.confirm} describedBy="activar-confirmar-message" />
                        </Field>
                        <Button type="submit" className="w-full">Activar cuenta</Button>
                    </form>
                    <button type="button" onClick={goToLogin} className={linkClasses}>¿Ya tienes cuenta? Iniciar sesión</button>
                </>
            )}

            {step === 'done' && invitation && (
                <>
                    <p role="status" className="flex items-center gap-3 rounded-md border-l-4 border-state-success bg-state-success-surface px-4 py-3.5 text-body-sm text-state-success">
                        <span aria-hidden="true" className="flex size-5 shrink-0 items-center justify-center rounded-full bg-state-success text-caption text-text-inverse">✓</span>
                        <span className="flex-1">Cuenta activada. Simulación: no se ha creado ninguna cuenta real.</span>
                    </p>
                    <p className="text-body-sm text-text-secondary">Hola, {invitation.name}. Ya puedes iniciar sesión con {invitation.email}.</p>
                    <Button onClick={goToLogin} autoFocus className="w-full">Iniciar sesión</Button>
                </>
            )}
        </Dialog>
    )
}
