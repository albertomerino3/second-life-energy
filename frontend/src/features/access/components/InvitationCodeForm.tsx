import { useState } from 'react'
import type { FormEvent } from 'react'
import Button from '../../../components/ui/Button'
import { Field, TextInput } from '../../../components/ui/FormField'
import { DEMO_CODE, checkInvitation } from '../services/invitationDemo'
import type { DemoInvitation } from '../services/invitationDemo'

interface InvitationCodeFormProps {
    id: string
    onValid: (invitation: DemoInvitation) => void
}

export default function InvitationCodeForm({ id, onValid }: InvitationCodeFormProps) {
    const [code, setCode] = useState('')
    const [error, setError] = useState('')

    const submit = (event: FormEvent) => {
        event.preventDefault()
        const result = checkInvitation(code)
        if (!result.valid) {
            setError(result.error)
            document.getElementById(id)?.focus()
            return
        }
        setError('')
        onValid(result.invitation)
    }

    return (
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
            <Field id={id} label="Código de invitación *" hint="Lo recibes de tu docente o de Administración." error={error}>
                <TextInput id={id} name="codigo" value={code} onChange={event => setCode(event.target.value)} placeholder={DEMO_CODE}
                    autoComplete="off" spellCheck={false} required hasError={!!error} describedBy={`${id}-message`} />
            </Field>
            <Button type="submit" className="w-full">Activar invitación</Button>
            <p className="flex items-center gap-2 rounded-md bg-state-info-surface px-3 py-2 text-body-sm font-semibold text-state-info">
                <span aria-hidden="true">ⓘ</span>
                <span className="flex-1">Demostración: no se crea ninguna cuenta real ni se guardan datos.</span>
            </p>
        </form>
    )
}
