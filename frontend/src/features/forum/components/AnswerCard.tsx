import { useState } from 'react'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import AuthorInfo from './AuthorInfo'
import EditForm from './EditForm'
import type { Answer } from '../types/forum'

interface AnswerCardProps {
    answer: Answer
    accepted: boolean
    role?: string
    canAccept: boolean
    canEdit: boolean
    moderatorRole?: string
    hiddenReason?: string
    onAccept: () => Promise<void>
    onEdit: (content: string) => Promise<void>
    onModerate: () => void
}

export default function AnswerCard({ answer, accepted, role, canAccept, canEdit, moderatorRole, hiddenReason, onAccept, onEdit, onModerate }: AnswerCardProps) {
    const [editing, setEditing] = useState(false)
    const [accepting, setAccepting] = useState(false)
    const [error, setError] = useState('')

    if (answer.status === 'hidden') {
        return (
            <article aria-label="Respuesta oculta por moderación" className="flex flex-col gap-3 rounded-2xl border border-border-default bg-state-disabled-bg p-6">
                <div><Badge variant="borrador">Oculta por moderación</Badge></div>
                <p className="text-body text-text-secondary">
                    {moderatorRole && hiddenReason ? `Motivo: ${hiddenReason}. ` : 'Esta respuesta se ha ocultado por moderación. '}
                    La autoría se conserva.
                </p>
                {moderatorRole && (
                    <div className="flex flex-wrap items-center gap-3">
                        <Badge variant="rol">{moderatorRole}</Badge>
                        <Button variant="secondary" onClick={onModerate}>Restaurar</Button>
                    </div>
                )}
            </article>
        )
    }

    async function accept() {
        setAccepting(true)
        setError('')
        try {
            await onAccept()
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : 'No se pudo marcar la solución.')
        } finally {
            setAccepting(false)
        }
    }

    const showActions = !editing && (canAccept || canEdit || !!moderatorRole)

    return (
        <article
            aria-label={accepted ? 'Solución aceptada' : undefined}
            className={`flex flex-col gap-3 rounded-2xl bg-surface-default p-6 ${accepted ? 'border-2 border-state-success' : 'border border-border-default'}`}
        >
            {accepted && <p className="text-body-sm font-semibold text-state-success">✓ Solución aceptada por el autor</p>}
            <AuthorInfo name={answer.author?.name} role={role} date={answer.createdAt} />
            {editing
                ? <EditForm
                    id={`respuesta-${answer.id}-editar`}
                    label="Editar respuesta"
                    initial={answer.content}
                    onCancel={() => setEditing(false)}
                    onSave={async content => {
                        await onEdit(content)
                        setEditing(false)
                    }}
                />
                : <p className="text-body whitespace-pre-line text-text-secondary">{answer.content}</p>}
            {showActions && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    {canAccept && (
                        <Button variant="tertiary" disabled={accepting} onClick={() => void accept()}>
                            {accepting ? 'Marcando…' : '✓ Marcar como solución'}
                        </Button>
                    )}
                    {canEdit && <Button variant="tertiary" onClick={() => setEditing(true)}>✎ Editar</Button>}
                    {moderatorRole && <Button variant="tertiary" onClick={onModerate}>Ocultar con motivo</Button>}
                </div>
            )}
            {error && <p role="alert" className="text-caption text-state-error">⚠ {error}</p>}
        </article>
    )
}
