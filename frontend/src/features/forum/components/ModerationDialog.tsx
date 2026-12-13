import { useState } from 'react'
import type { FormEvent } from 'react'
import Button from '../../../components/ui/Button'
import Dialog from '../../../components/ui/Dialog'
import { Field, TextArea, TextInput } from '../../../components/ui/FormField'
import type { ModerationAction } from '../types/forum'

const REASONS = [
    'Ofensivo o falta de respeto',
    'Provocación o troleo',
    'Contenido fuera de tema',
    'Spam o publicidad',
    'Datos personales o ajenos',
    'Contenido ilegal',
    'Indicación insegura o peligrosa',
]
const OTHER = 'Otro motivo (escribir)…'

interface ModerationFormProps {
    action: ModerationAction
    onClose: () => void
    onConfirm: (reason: string) => Promise<void>
}

function ModerationForm({ action, onClose, onConfirm }: ModerationFormProps) {
    const [choice, setChoice] = useState('')
    const [text, setText] = useState('')
    const [errors, setErrors] = useState<{ choice?: string; text?: string; server?: string }>({})
    const [sending, setSending] = useState(false)
    const hiding = action === 'hide'
    const needsText = !hiding || choice === OTHER

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const next: typeof errors = {}
        if (hiding && !choice) next.choice = 'Error: elige un motivo para ocultar la aportación.'
        if (needsText && !text.trim()) next.text = hiding ? 'Error: escribe el motivo.' : 'Error: indica el motivo de la restauración.'
        setErrors(next)
        if (next.choice || next.text) return
        setSending(true)
        try {
            await onConfirm(needsText ? text.trim() : choice)
        } catch (error) {
            setErrors({ server: error instanceof Error ? error.message : 'No se pudo guardar la moderación.' })
            setSending(false)
        }
    }

    return (
        <form noValidate onSubmit={submit} className="flex flex-col gap-4">
            {hiding && (
                <fieldset aria-describedby={errors.choice ? 'motivo-error' : undefined} className="flex flex-col rounded-md border border-border-input py-2">
                    <legend className="sr-only">Motivo para ocultar</legend>
                    <p aria-hidden className="px-4 pt-2 pb-1 text-overline font-bold tracking-[2px] text-text-secondary uppercase">Motivo para ocultar</p>
                    {[...REASONS, OTHER].map(reason => {
                        const checked = choice === reason
                        return (
                            <label key={reason} className={`flex min-h-11 cursor-pointer items-center gap-3 px-4 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:-outline-offset-2 has-[input:focus-visible]:outline-state-focus ${checked ? 'bg-surface-primary text-label font-semibold text-text-brand' : 'text-body text-text-primary hover:bg-surface-muted'}`}>
                                <input type="radio" name="motivo" value={reason} checked={checked} onChange={() => setChoice(reason)} className="size-4 shrink-0 accent-action-primary outline-none" />
                                {reason}
                            </label>
                        )
                    })}
                </fieldset>
            )}
            {errors.choice && <p id="motivo-error" role="alert" className="-mt-2 text-caption text-state-error">⚠ {errors.choice}</p>}
            {needsText && (
                <Field id="motivo-texto" label={hiding ? 'Escribe el motivo *' : 'Motivo de la restauración *'} hint="Máximo 255 caracteres." error={errors.text}>
                    {hiding
                        ? <TextInput id="motivo-texto" value={text} maxLength={255} onChange={event => setText(event.target.value)} hasError={!!errors.text} describedBy="motivo-texto-message" />
                        : <TextArea id="motivo-texto" value={text} maxLength={255} rows={3} onChange={event => setText(event.target.value)} hasError={!!errors.text} describedBy="motivo-texto-message" />}
                </Field>
            )}
            {errors.server && <p role="alert" className="rounded-md bg-state-error-surface px-3 py-2 text-body-sm font-semibold text-state-error">⚠ {errors.server}</p>}
            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <Button variant="secondary" onClick={onClose}>Cancelar</Button>
                <Button type="submit" disabled={sending}>
                    {sending ? 'Guardando…' : hiding ? 'Ocultar con motivo' : 'Restaurar'}
                </Button>
            </div>
        </form>
    )
}

interface ModerationDialogProps extends ModerationFormProps {
    open: boolean
    target: 'question' | 'answer'
}

export default function ModerationDialog({ open, target, action, onClose, onConfirm }: ModerationDialogProps) {
    const item = target === 'question' ? 'La pregunta' : 'La respuesta'
    return (
        <Dialog
            title={action === 'hide' ? 'Motivo de moderación' : 'Restaurar con motivo'}
            open={open}
            onClose={onClose}
            description={action === 'hide'
                ? `${item} dejará de verse en el foro público. La moderación queda registrada y se conserva la autoría.`
                : `${item} volverá a verse en el foro público. La restauración queda registrada.`}
        >
            <ModerationForm action={action} onClose={onClose} onConfirm={onConfirm} />
        </Dialog>
    )
}
