import { useState } from 'react'
import type { FormEvent } from 'react'
import Button from '../../../components/ui/Button'
import { Field, TextArea } from '../../../components/ui/FormField'

interface EditFormProps {
    id: string
    label: string
    initial: string
    onSave: (content: string) => Promise<void>
    onCancel: () => void
}

export default function EditForm({ id, label, initial, onSave, onCancel }: EditFormProps) {
    const [content, setContent] = useState(initial)
    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (!content.trim()) {
            setError('Error: el texto no puede quedar vacío.')
            return
        }
        setSaving(true)
        try {
            await onSave(content.trim())
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : 'No se pudieron guardar los cambios.')
            setSaving(false)
        }
    }

    return (
        <form noValidate onSubmit={submit} className="flex flex-col gap-3">
            <Field id={id} label={label} error={error}>
                <TextArea id={id} value={content} rows={4} autoFocus onChange={event => setContent(event.target.value)} hasError={!!error} describedBy={error ? `${id}-message` : undefined} />
            </Field>
            <div className="flex flex-wrap gap-3">
                <Button type="submit" disabled={saving}>{saving ? 'Guardando…' : 'Guardar cambios'}</Button>
                <Button variant="secondary" onClick={onCancel}>Cancelar</Button>
            </div>
        </form>
    )
}
