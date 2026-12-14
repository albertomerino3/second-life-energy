import { useState } from 'react'
import type { FormEvent } from 'react'
import Button from '../../../components/ui/Button'
import { Field, TextInput } from '../../../components/ui/FormField'
import type { RequestContact } from '../types/request'

interface ContactStepProps {
    contact: RequestContact
    onChange: (contact: RequestContact) => void
    onBack: () => void
    onNext: () => void
}

type RequiredField = 'contactName' | 'contactEmail'
type Errors = Partial<Record<RequiredField, string>>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const REQUIRED_MESSAGE = 'Error: este campo es obligatorio.'

const fields: Record<RequiredField, { id: string; label: string }> = {
    contactName: { id: 'solicitud-nombre', label: 'Nombre' },
    contactEmail: { id: 'solicitud-correo', label: 'Correo electrónico' },
}

function validate(contact: RequestContact): Errors {
    const errors: Errors = {}
    const email = contact.contactEmail.trim()
    if (!contact.contactName.trim()) errors.contactName = REQUIRED_MESSAGE
    if (!email) errors.contactEmail = REQUIRED_MESSAGE
    else if (!EMAIL_PATTERN.test(email)) errors.contactEmail = 'Error: introduce un correo con formato nombre@dominio'
    return errors
}

export default function ContactStep({ contact, onChange, onBack, onNext }: ContactStepProps) {
    const [errors, setErrors] = useState<Errors>({})
    const invalid = (Object.keys(fields) as RequiredField[]).filter(field => errors[field])

    const update = (field: keyof RequestContact, value: string) => {
        onChange({ ...contact, [field]: value })
        if (field in errors) setErrors(current => {
            const next = { ...current }
            delete next[field as RequiredField]
            return next
        })
    }

    const submit = (event: FormEvent) => {
        event.preventDefault()
        const next = validate(contact)
        setErrors(next)
        const first = (Object.keys(fields) as RequiredField[]).find(field => next[field])
        if (first) document.getElementById(fields[first].id)?.focus()
        else onNext()
    }

    const describedBy = (field: RequiredField) => errors[field] ? `${fields[field].id}-message` : undefined

    return (
        <form noValidate onSubmit={submit} className="flex flex-col gap-6">
            <p className="text-body-sm text-text-secondary">Solo los usamos para esta demostración. No se envían a terceros.</p>
            {invalid.length > 0 && (
                <p role="alert" className="rounded-md border-l-4 border-state-warning bg-state-warning-surface px-4 py-3 text-body-sm text-text-primary">
                    Revisa {invalid.length} {invalid.length === 1 ? 'campo' : 'campos'} antes de continuar: {invalid.map(field => fields[field].label).join(' y ')}.
                </p>
            )}
            <p className="text-caption text-text-secondary">Los campos con * son obligatorios.</p>
            <Field id={fields.contactName.id} label="Nombre *" error={errors.contactName}>
                <TextInput
                    id={fields.contactName.id}
                    name="contactName"
                    autoComplete="name"
                    placeholder="Escribe tu nombre"
                    maxLength={150}
                    required
                    value={contact.contactName}
                    onChange={event => update('contactName', event.target.value)}
                    hasError={!!errors.contactName}
                    describedBy={describedBy('contactName')}
                />
            </Field>
            <Field id={fields.contactEmail.id} label="Correo electrónico *" error={errors.contactEmail}>
                <TextInput
                    id={fields.contactEmail.id}
                    name="contactEmail"
                    type="email"
                    autoComplete="email"
                    placeholder="nombre@centro.es"
                    maxLength={255}
                    required
                    value={contact.contactEmail}
                    onChange={event => update('contactEmail', event.target.value)}
                    hasError={!!errors.contactEmail}
                    describedBy={describedBy('contactEmail')}
                />
            </Field>
            <Field id="solicitud-centro" label="Centro educativo">
                <TextInput
                    id="solicitud-centro"
                    name="notes"
                    autoComplete="organization"
                    placeholder="Nombre del centro"
                    maxLength={150}
                    value={contact.notes}
                    onChange={event => update('notes', event.target.value)}
                />
            </Field>
            <div className="flex flex-col gap-2 sm:flex-row sm:justify-end sm:gap-3">
                <Button variant="secondary" onClick={onBack} className="w-full sm:w-auto">Volver</Button>
                <Button type="submit" className="w-full sm:w-auto">Siguiente</Button>
            </div>
        </form>
    )
}
