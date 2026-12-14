import { useState } from 'react'
import type { FormEvent } from 'react'
import Button from '../../../components/ui/Button'
import { Field, TextInput } from '../../../components/ui/FormField'
import { CODE_EXAMPLE, checkInvitation } from '../services/invitationAccess'
import type { ValidInvitation } from '../services/invitationAccess'

interface InvitationCodeFormProps {
    id: string
    onValid: (invitation: ValidInvitation) => void
}

export default function InvitationCodeForm({ id, onValid }: InvitationCodeFormProps) {
    const [code, setCode] = useState('')
    const [error, setError] = useState('')
    const [checking, setChecking] = useState(false)

    const submit = async (event: FormEvent) => {
        event.preventDefault()
        if (checking) return
        setChecking(true)
        const result = await checkInvitation(code)
        setChecking(false)
        if (!result.valid) {
            setError(result.error)
            document.getElementById(id)?.focus()
            return
        }
        setError('')
        onValid(result.invitation)
    }

    return (
        <form onSubmit={event => void submit(event)} noValidate className="flex flex-col gap-4">
            <Field id={id} label="Código de invitación *" hint="Lo recibes de tu docente o de Administración." error={error}>
                <TextInput id={id} name="codigo" value={code} onChange={event => setCode(event.target.value)} placeholder={CODE_EXAMPLE}
                    autoComplete="off" spellCheck={false} required hasError={!!error} describedBy={`${id}-message`} />
            </Field>
            <Button type="submit" disabled={checking} className="w-full">{checking ? 'Comprobando invitación…' : 'Activar invitación'}</Button>
        </form>
    )
}
