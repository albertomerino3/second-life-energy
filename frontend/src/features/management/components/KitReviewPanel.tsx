import { useEffect, useRef, useState } from 'react'
import Button from '../../../components/ui/Button'
import { Field, TextInput } from '../../../components/ui/FormField'
import type { ReviewDecision } from '../../articleReview/types/articleReview'
import { formatDate } from '../services/access'
import type { KitProposal, KitReview } from '../services/kitReviewService'

interface KitReviewPanelProps {
    kit: KitProposal
    reviews: KitReview[]
    canReview: boolean
    saving: boolean
    error: string
    focusOnMount: boolean
    onDecision: (decision: ReviewDecision, comments: string | null) => void
    onSubmit?: () => void
}

const RETURN_ERROR = 'Error: escribe las observaciones antes de devolver el kit.'

export default function KitReviewPanel({ kit, reviews, canReview, saving, error, focusOnMount, onDecision, onSubmit }: KitReviewPanelProps) {
    const [comments, setComments] = useState('')
    const [commentsError, setCommentsError] = useState('')
    const headingRef = useRef<HTMLHeadingElement>(null)
    const reviewing = canReview && kit.status === 'in_review'
    const submittable = !!onSubmit && (kit.status === 'draft' || kit.status === 'returned')
    const author = kit.createdBy?.name ?? 'Autoría sin datos'
    const components = (kit.components ?? []).map(item => `${item.KitComponent?.quantity ?? 1} × ${item.name}`).join(', ')
    const history = [...reviews].sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))

    useEffect(() => {
        if (focusOnMount) headingRef.current?.focus()
    }, [focusOnMount])

    function returnKit() {
        if (!comments.trim()) {
            setCommentsError(RETURN_ERROR)
            document.getElementById('kit-observaciones')?.focus()
            return
        }
        onDecision('returned', comments.trim())
    }

    return (
        <section aria-labelledby="kit-panel-titulo" className="flex flex-col gap-4 rounded-lg border border-border-default bg-surface-default p-6">
            <h2 id="kit-panel-titulo" ref={headingRef} tabIndex={-1} className="text-subtitle font-semibold text-text-heading outline-none lg:text-h3">
                {reviewing ? 'Revisar' : 'Ver'} · {kit.name}
            </h2>
            <div className="flex flex-col gap-2 text-body text-text-primary">
                <p>{kit.description}</p>
                {components && <p>Contenido: {components}.</p>}
                {kit.specifications && <p>Especificaciones: {kit.specifications}</p>}
                <p>Autoría: {author}{reviewing ? ' (se conserva al aprobar)' : ''}.</p>
            </div>
            {reviewing && (
                <>
                    <Field id="kit-observaciones" label="Observaciones (obligatorias para devolver)" error={commentsError}>
                        <TextInput
                            id="kit-observaciones"
                            value={comments}
                            hasError={!!commentsError}
                            describedBy={commentsError ? 'kit-observaciones-message' : undefined}
                            onChange={event => {
                                setComments(event.target.value)
                                if (commentsError) setCommentsError('')
                            }}
                        />
                    </Field>
                    {error && <p role="alert" className="text-body-sm text-state-error">⚠ {error}</p>}
                    <div className="flex flex-col gap-3 sm:flex-row">
                        <Button variant="secondary" disabled={saving} onClick={returnKit}>Devolver con observaciones</Button>
                        <Button disabled={saving} onClick={() => onDecision('approved', comments.trim() || null)}>Aprobar y publicar</Button>
                    </div>
                </>
            )}
            {submittable && (
                <>
                    {error && <p role="alert" className="text-body-sm text-state-error">⚠ {error}</p>}
                    <div className="flex flex-col gap-3 sm:flex-row">
                        <Button disabled={saving} onClick={onSubmit}>Enviar a revisión</Button>
                    </div>
                </>
            )}
            <div className="flex flex-col gap-1 border-t border-border-default pt-4">
                <h3 className="text-body-sm font-semibold text-text-primary">Historial de la propuesta</h3>
                <ul className="flex flex-col gap-1 text-body-sm text-text-secondary">
                    {history.map(review => (
                        <li key={review.id}>
                            {formatDate(review.createdAt, true)} · {review.reviewer?.name ?? 'Revisión'} {review.decision === 'approved' ? 'aprobó el kit' : 'devolvió el kit'}
                            {review.comments ? `: «${review.comments}»` : '.'}
                        </li>
                    ))}
                    {kit.status === 'in_review' && <li>{formatDate(kit.updatedAt, true)} · {author} envió el kit a revisión.</li>}
                    <li>{formatDate(kit.createdAt, true)} · {author} guardó el borrador.</li>
                </ul>
                <p className="text-caption text-text-secondary">
                    En la solución real, cada envío, aprobación, devolución y cambio de permisos queda en el registro de auditoría con fecha y persona.
                </p>
            </div>
        </section>
    )
}
