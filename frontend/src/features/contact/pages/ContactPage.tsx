import { useState } from 'react'
import type { FormEvent } from 'react'
import { useLayout } from '../../../components/layout/layoutContext'
import Button from '../../../components/ui/Button'
import { Field, TextArea, TextInput } from '../../../components/ui/FormField'
import MessageSentDialog from '../components/MessageSentDialog'
import { contactService } from '../services/contactService'

interface ContactForm {
    name: string
    email: string
    reason: string
    message: string
    privacy: boolean
}

type ContactErrors = Partial<Record<'name' | 'email' | 'message' | 'privacy', string>>

const emptyForm: ContactForm = { name: '', email: '', reason: '', message: '', privacy: false }
const team = ['Alexia', 'Sebastian', 'Alberto', 'Celeste']
const fieldIds = { name: 'contacto-nombre', email: 'contacto-correo', message: 'contacto-mensaje', privacy: 'contacto-privacidad' }

function validate(form: ContactForm): ContactErrors {
    const errors: ContactErrors = {}
    if (!form.name.trim()) errors.name = 'Error: escribe tu nombre.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = 'Error: introduce un correo válido (ej. nombre@centro.es).'
    if (!form.message.trim()) errors.message = 'Error: escribe tu mensaje.'
    if (!form.privacy) errors.privacy = 'Error: marca la casilla de privacidad para poder enviar.'
    return errors
}

export default function ContactPage() {
    const { openPrivacy } = useLayout()
    const [form, setForm] = useState<ContactForm>(emptyForm)
    const [submitted, setSubmitted] = useState(false)
    const [reference, setReference] = useState('')
    const [sending, setSending] = useState(false)
    const [serverError, setServerError] = useState('')
    const errors: ContactErrors = submitted ? validate(form) : {}
    const hasErrors = Object.keys(errors).length > 0

    const set = <K extends keyof ContactForm>(key: K, value: ContactForm[K]) => setForm(current => ({ ...current, [key]: value }))

    const submit = async (event: FormEvent) => {
        event.preventDefault()
        const found = validate(form)
        const first = (Object.keys(fieldIds) as (keyof typeof fieldIds)[]).find(key => found[key])
        if (first) {
            setSubmitted(true)
            document.getElementById(fieldIds[first])?.focus()
            return
        }
        setSending(true)
        setServerError('')
        try {
            const result = await contactService.send({
                name: form.name.trim(),
                email: form.email.trim(),
                reason: form.reason.trim(),
                message: form.message.trim(),
                privacyAccepted: form.privacy,
            })
            setReference(result.reference)
        } catch (error) {
            setServerError(error instanceof Error ? error.message : 'No se pudo enviar el mensaje. Inténtalo de nuevo.')
        } finally {
            setSending(false)
        }
    }

    const reset = () => {
        setForm(emptyForm)
        setSubmitted(false)
        setReference('')
        setServerError('')
    }

    return (
        <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 pt-8 pb-12 lg:gap-8 lg:px-16 lg:pt-12 lg:pb-16">
            <header className="flex flex-col gap-4">
                <h1 className="text-[1.625rem] leading-[2.125rem] font-bold text-text-heading lg:text-h2">Contacto</h1>
                <p className="text-body text-text-secondary">¿Tienes una duda sobre los kits, quieres colaborar con tu centro o donar componentes? Escríbenos.</p>
            </header>

            <section aria-labelledby="contacto-formulario" className="flex flex-col gap-4 rounded-lg border border-border-default bg-surface-default px-5 pt-6 pb-6 lg:gap-5 lg:p-8">
                <div className="flex flex-col gap-4 lg:gap-1">
                    <h2 id="contacto-formulario" className="text-subtitle font-semibold text-text-heading lg:text-h3">Envíanos un mensaje</h2>
                    <p className="text-body-sm text-text-secondary">Los campos con * son obligatorios.</p>
                </div>

                {serverError && !hasErrors && (
                    <p role="alert" className="flex items-center gap-3 rounded-md border-l-4 border-state-error bg-state-error-surface px-4 py-3.5 text-body-sm text-state-error">
                        <span aria-hidden="true" className="flex size-5 shrink-0 items-center justify-center rounded-full bg-state-error text-caption text-text-inverse">×</span>
                        <span className="flex-1">{serverError}</span>
                    </p>
                )}

                {hasErrors && (
                    <p role="alert" className="flex items-center gap-3 rounded-md border-l-4 border-state-error bg-state-error-surface px-4 py-3.5 text-body-sm text-state-error">
                        <span aria-hidden="true" className="flex size-5 shrink-0 items-center justify-center rounded-full bg-state-error text-caption text-text-inverse">×</span>
                        <span className="flex-1">Revisa los campos marcados para poder enviar el mensaje.</span>
                    </p>
                )}

                <form onSubmit={submit} noValidate className="flex flex-col gap-4 lg:gap-5">
                    <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
                        <Field id={fieldIds.name} label="Nombre *" error={errors.name}>
                            <TextInput id={fieldIds.name} name="nombre" autoComplete="name" placeholder="Nombre completo" required
                                value={form.name} onChange={event => set('name', event.target.value)}
                                hasError={!!errors.name} describedBy={errors.name ? `${fieldIds.name}-message` : undefined} />
                        </Field>
                        <Field id={fieldIds.email} label="Correo *" error={errors.email}>
                            <TextInput id={fieldIds.email} name="correo" type="email" autoComplete="email" placeholder="nombre@ejemplo.org" required
                                value={form.email} onChange={event => set('email', event.target.value)}
                                hasError={!!errors.email} describedBy={errors.email ? `${fieldIds.email}-message` : undefined} />
                        </Field>
                    </div>
                    <Field id="contacto-motivo" label="Motivo">
                        <TextInput id="contacto-motivo" name="motivo" placeholder="Escribe tu motivo..."
                            value={form.reason} onChange={event => set('reason', event.target.value)} />
                    </Field>
                    <Field id={fieldIds.message} label="Mensaje *" error={errors.message}>
                        <TextArea id={fieldIds.message} name="mensaje" placeholder="Escribe tu consulta o propuesta…" required rows={3}
                            value={form.message} onChange={event => set('message', event.target.value)}
                            hasError={!!errors.message} describedBy={errors.message ? `${fieldIds.message}-message` : undefined} />
                    </Field>

                    <div className="flex flex-col">
                        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-body text-text-primary">
                            <input id={fieldIds.privacy} type="checkbox" name="privacidad" checked={form.privacy} required
                                onChange={event => set('privacy', event.target.checked)}
                                aria-invalid={!!errors.privacy || undefined} aria-describedby={errors.privacy ? `${fieldIds.privacy}-message` : undefined}
                                className="peer sr-only" />
                            <span aria-hidden="true" className={`flex size-5 shrink-0 items-center justify-center rounded-sm border-2 text-body-sm font-semibold text-text-inverse peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-state-focus ${form.privacy ? 'border-action-primary bg-action-primary' : errors.privacy ? 'border-state-error bg-surface-default' : 'border-border-input bg-surface-default'}`}>
                                {form.privacy && '✓'}
                            </span>
                            <span>
                                He leído la{' '}
                                <button type="button" onClick={openPrivacy} className="text-text-link underline underline-offset-4 hover:text-action-primary-hover">información de privacidad</button>
                                {' '}*
                            </span>
                        </label>
                        {errors.privacy && <p id={`${fieldIds.privacy}-message`} role="alert" className="text-caption text-state-error">⚠ {errors.privacy}</p>}
                    </div>

                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                        <Button type="submit" disabled={sending} className="w-full lg:w-auto">{sending ? 'Enviando…' : 'Enviar mensaje'}</Button>
                        <p className="flex items-center gap-2 rounded-md bg-state-info-surface px-3 py-2 text-body-sm font-semibold text-state-info">
                            <span aria-hidden="true">ⓘ</span>
                            <span>Envío ficticio</span>
                        </p>
                    </div>
                </form>
            </section>

            <section id="sobre-el-proyecto" aria-labelledby="contacto-proyecto" className="flex flex-col gap-3 rounded-lg border border-border-default bg-surface-default px-5 py-6 lg:p-6">
                <h2 id="contacto-proyecto" className="text-overline font-bold tracking-[2px] text-text-brand uppercase">Sobre el proyecto</h2>
                <p className="text-body-sm text-text-primary">Iniciativa del IES La Guancha. Desarrollo educativo del alumnado de 2.º DAW-T del IES El Rincón.</p>
                <h3 className="text-body-sm font-semibold text-text-secondary">Responsables</h3>
                <ul className="flex flex-col gap-3 lg:flex-row lg:gap-6">
                    {team.map(person => (
                        <li key={person} className="flex items-center gap-3 lg:flex-1">
                            <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full border border-primary-200 bg-surface-primary text-label font-semibold text-text-brand">{person.charAt(0)}</span>
                            <span className="text-body-sm font-semibold text-text-primary">{person}</span>
                        </li>
                    ))}
                </ul>
            </section>

            <MessageSentDialog open={!!reference} reference={reference} onClose={reset} onNewMessage={reset} />
        </div>
    )
}
