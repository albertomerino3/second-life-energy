import { useState } from 'react'
import type { FormEvent } from 'react'
import Button from '../../../components/ui/Button'
import Dialog from '../../../components/ui/Dialog'
import { Field, TextInput } from '../../../components/ui/FormField'
import { authService } from '../../auth/services/authService'

interface LoginDialogProps {
    open: boolean
    onClose: () => void
    onActivate: () => void
}

export default function LoginDialog({ open, onClose, onActivate }: LoginDialogProps) {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [help, setHelp] = useState(false)
    const [submitting, setSubmitting] = useState(false)

    const close = () => {
        setPassword('')
        setError('')
        setHelp(false)
        onClose()
    }

    const submit = async (event: FormEvent) => {
        event.preventDefault()
        if (!email.trim() || !password) {
            setError('Escribe tu correo electrónico y tu contraseña.')
            return
        }
        setSubmitting(true)
        setError('')
        try {
            await authService.login({ email, password })
            close()
        } catch (err) {
            setError(err instanceof Error ? err.message : 'No se pudo iniciar sesión.')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <Dialog title="Iniciar sesión" open={open} onClose={close}>
            <form onSubmit={submit} noValidate className="flex flex-col gap-6">
                <Field id="login-email" label="Correo electrónico">
                    <TextInput id="login-email" type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} hasError={!!error} describedBy={error ? 'login-error' : undefined} required />
                </Field>
                <Field id="login-password" label="Contraseña">
                    <TextInput id="login-password" type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} hasError={!!error} describedBy={error ? 'login-error' : undefined} required />
                </Field>
                {error && <p id="login-error" role="alert" className="text-caption text-state-error">⚠ Error: {error}</p>}
                <Button type="submit" disabled={submitting} className="w-full">{submitting ? 'Iniciando sesión…' : 'Iniciar sesión'}</Button>
            </form>
            <button type="button" onClick={() => setHelp(value => !value)} aria-expanded={help} className="flex min-h-11 items-center self-start text-label font-semibold text-text-link underline underline-offset-4 hover:text-action-primary-hover">
                ¿Olvidaste tu contraseña?
            </button>
            {help && <p className="rounded-md bg-state-info-surface p-3 text-body-sm text-state-info">Es una demostración educativa: pide a tu docente o a la administración que te envíe una nueva invitación.</p>}
            <hr className="border-border-default" />
            <button type="button" onClick={() => { close(); onActivate() }} className="flex min-h-11 items-center self-start text-left text-label font-semibold text-text-link underline underline-offset-4 hover:text-action-primary-hover">
                ¿Tienes una invitación? Activar cuenta
            </button>
            <p className="text-caption text-text-secondary">El acceso es solo por invitación. Puedes consultar el catálogo, los recursos y el foro sin cuenta.</p>
        </Dialog>
    )
}
