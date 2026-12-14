import { useState } from 'react'
import type { FormEvent } from 'react'
import Button from '../../../components/ui/Button'
import { Field, TextArea } from '../../../components/ui/FormField'
import ParticipationNotice from './ParticipationNotice'

interface ReplyFormProps {
    signedIn: boolean
    onLogin: () => void
    onSubmit: (content: string) => Promise<void>
}

export default function ReplyForm({ signedIn, onLogin, onSubmit }: ReplyFormProps) {
    const [content, setContent] = useState('')
    const [error, setError] = useState('')
    const [sending, setSending] = useState(false)
    const [message, setMessage] = useState('')

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setMessage('')
        if (!content.trim()) {
            setError('Error: escribe tu respuesta antes de publicarla.')
            return
        }
        setError('')
        setSending(true)
        try {
            await onSubmit(content.trim())
            setContent('')
            setMessage('✓ Respuesta publicada.')
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : 'No se pudo publicar la respuesta.')
        } finally {
            setSending(false)
        }
    }

    return (
        <section aria-labelledby="tu-respuesta" className="flex flex-col gap-3 rounded-2xl border border-border-default bg-surface-default p-6">
            <h2 id="tu-respuesta" className="text-[18px]/[26px] font-semibold text-text-heading lg:text-subtitle">Tu respuesta</h2>
            {signedIn
                ? (
                    <form noValidate onSubmit={submit} className="flex flex-col gap-3">
                        <Field id="respuesta" label="Escribe tu respuesta *" hint="Explica qué comprobarías o comparte tu experiencia. No incluyas datos personales." error={error}>
                            <TextArea
                                id="respuesta"
                                value={content}
                                rows={4}
                                onChange={event => setContent(event.target.value)}
                                hasError={!!error}
                                describedBy="respuesta-message"
                            />
                        </Field>
                        <div className="flex flex-wrap items-center gap-3">
                            <Button type="submit" disabled={sending}>{sending ? 'Publicando…' : 'Publicar respuesta'}</Button>
                            <p aria-live="polite" className="text-body-sm font-semibold text-state-success">{message}</p>
                        </div>
                    </form>
                )
                : <ParticipationNotice action="responder" onLogin={onLogin} />}
        </section>
    )
}
