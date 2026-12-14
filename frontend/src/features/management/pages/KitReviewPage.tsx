import { useCallback, useEffect, useRef, useState } from 'react'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import ListState from '../../../components/ui/ListState'
import { useSession } from '../../../hooks/useSession'
import type { ReviewDecision } from '../../articleReview/types/articleReview'
import type { ArticleStatus } from '../../articles/types/article'
import KitReviewPanel from '../components/KitReviewPanel'
import Notice from '../components/Notice'
import { formatDate } from '../services/access'
import { kitReviewService } from '../services/kitReviewService'
import type { KitProposal, KitReview } from '../services/kitReviewService'

const FLOW = [
    <Badge key="borrador" variant="borrador">1 · Borrador</Badge>,
    <Badge key="revision" variant="simulacion">2 · Enviado a revisión</Badge>,
    <Badge key="aprobado" variant="disponible">3a · Aprobado</Badge>,
    <Badge key="devuelto" variant="agotado">3b · Devuelto con observaciones</Badge>,
]

function StatusBadge({ status }: { status: ArticleStatus }) {
    if (status === 'in_review') return <Badge variant="simulacion">En revisión</Badge>
    if (status === 'returned') return <Badge variant="agotado">Devuelto</Badge>
    if (status === 'published') return <Badge variant="disponible">Aprobado</Badge>
    return <Badge variant="borrador" />
}

function describe(kit: KitProposal, review?: KitReview) {
    const author = kit.createdBy?.name ?? 'Autoría sin datos'
    if (kit.status === 'in_review') return `${author} · enviado el ${formatDate(kit.updatedAt)}`
    if (kit.status === 'returned') {
        const comments = review?.comments ? ` · Observaciones: «${review.comments}»` : ''
        return `${author} · devuelto el ${formatDate(review?.createdAt ?? kit.updatedAt)}${comments}`
    }
    if (kit.status === 'published') return `${author} · aprobado el ${formatDate(review?.createdAt ?? kit.updatedAt)}`
    return `${author} · borrador guardado el ${formatDate(kit.updatedAt)}`
}

export default function KitReviewPage() {
    const session = useSession()
    const isStudent = session?.role === 'student'
    const [kits, setKits] = useState<KitProposal[]>([])
    const [reviews, setReviews] = useState<KitReview[]>([])
    const [state, setState] = useState<'loading' | 'error' | 'ready'>('loading')
    const [selectedId, setSelectedId] = useState<number | null>(null)
    const [focusPanel, setFocusPanel] = useState(false)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')
    const messageRef = useRef<HTMLParagraphElement>(null)

    const refresh = useCallback(() => Promise.all([
        kitReviewService.getKits(),
        kitReviewService.getReviews(),
    ]).then(([kitList, reviewList]) => {
        setKits(kitList)
        setReviews(reviewList)
        setState('ready')
    }), [])

    const load = useCallback(() => {
        setState('loading')
        refresh().catch(() => setState('error'))
    }, [refresh])

    useEffect(() => {
        refresh().catch(() => setState('error'))
    }, [refresh])

    if (!session) return null

    const visible = isStudent
        ? kits.filter(kit => kit.createdById === session.userId)
        : kits.filter(kit => kit.status !== 'draft')
    const pending = visible.filter(kit => kit.status === 'in_review')
    const selected = visible.find(kit => kit.id === selectedId) ?? (isStudent ? undefined : pending[0])
    const reviewsFor = (kitId: number) => reviews
        .filter(review => review.articleId === kitId)
        .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))

    function select(kit: KitProposal) {
        setError('')
        setSelectedId(kit.id)
        setFocusPanel(true)
    }

    async function run(kit: KitProposal, action: () => Promise<unknown>, success: string, failure: string) {
        setSaving(true)
        setError('')
        setFocusPanel(false)
        try {
            await action()
            setMessage(success)
            setSelectedId(kit.id)
            await refresh()
            window.setTimeout(() => messageRef.current?.focus())
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : failure)
        } finally {
            setSaving(false)
        }
    }

    function decide(kit: KitProposal, decision: ReviewDecision, comments: string | null) {
        return run(
            kit,
            () => kitReviewService.review(kit, decision, comments),
            decision === 'approved' ? `«${kit.name}» se ha aprobado y publicado.` : `«${kit.name}» se ha devuelto con observaciones.`,
            'No se pudo guardar la revisión.',
        )
    }

    function submit(kit: KitProposal) {
        return run(kit, () => kitReviewService.sendToReview(kit), `«${kit.name}» se ha enviado a revisión.`, 'No se pudo enviar el kit a revisión.')
    }

    return (
        <>
            <ol aria-label="Flujo de estados de una propuesta de kit" className="flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                {FLOW.map((badge, index) => (
                    <li key={badge.key} className="flex items-center gap-2">
                        {badge}
                        {index < FLOW.length - 1 && <span aria-hidden className="hidden text-label font-semibold text-text-secondary sm:inline">→</span>}
                    </li>
                ))}
            </ol>

            <p ref={messageRef} tabIndex={-1} role="status" aria-live="polite" className="text-body-sm text-state-success outline-none empty:hidden">{message}</p>

            {state === 'loading' && <ListState state="loading" loadingText="Cargando propuestas de kits…" />}
            {state === 'error' && <ListState state="error" title="No se pudieron cargar las propuestas" onAction={load} />}
            {state === 'ready' && visible.length === 0 && (
                <ListState
                    state="empty"
                    title={isStudent ? 'Todavía no tienes propuestas de kits' : 'No hay kits para revisar'}
                    message={isStudent
                        ? 'Cuando guardes un borrador de kit aparecerá aquí con su estado de revisión.'
                        : 'Cuando el alumnado colaborador envíe un kit a revisión aparecerá en esta lista.'}
                />
            )}
            {state === 'ready' && visible.length > 0 && (
                <>
                    {!isStudent && pending.length === 0 && (
                        <p className="text-body-sm text-text-secondary">No hay kits pendientes de revisión. Puedes consultar el historial de los ya revisados.</p>
                    )}
                    <ul aria-label={isStudent ? 'Mis propuestas de kits' : 'Propuestas de kits'} className="overflow-hidden rounded-lg border border-border-default bg-surface-default">
                        {visible.map(kit => {
                            const current = selected?.id === kit.id
                            const action = !isStudent && kit.status === 'in_review' ? 'Revisar' : 'Ver'
                            return (
                                <li key={kit.id} className={`flex flex-col items-start gap-4 border-t border-border-default px-6 py-4 first:border-t-0 lg:flex-row lg:items-center ${current ? 'bg-state-info-surface' : ''}`}>
                                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                                        <h2 className="text-label font-semibold text-text-primary">{kit.name}</h2>
                                        <p className="text-body-sm text-text-secondary">{describe(kit, reviewsFor(kit.id)[0])}</p>
                                    </div>
                                    <StatusBadge status={kit.status} />
                                    <Button variant="tertiary" aria-label={`${action} ${kit.name}`} aria-current={current ? 'true' : undefined} onClick={() => select(kit)}>{action}</Button>
                                </li>
                            )
                        })}
                    </ul>
                </>
            )}

            {state === 'ready' && selected && (
                <KitReviewPanel
                    key={`${selected.id}-${selected.status}`}
                    kit={selected}
                    reviews={reviewsFor(selected.id)}
                    canReview={!isStudent}
                    saving={saving}
                    error={error}
                    focusOnMount={focusPanel}
                    onDecision={(decision, comments) => void decide(selected, decision, comments)}
                    onSubmit={isStudent ? () => void submit(selected) : undefined}
                />
            )}

            <Notice tone="info">
                Vista de Alumnado colaborador: ve sus borradores con los botones «Guardar borrador» y «Enviar a revisión»; nunca «Aprobar». Profesorado sin permiso delegado no ve esta sección. La gestión global de usuarios y solicitudes es solo de Administración.
            </Notice>
        </>
    )
}
