import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import ListState from '../../../components/ui/ListState'
import { buttonClasses } from '../../../components/ui/buttonClasses'
import { useLayout } from '../../../components/layout/layoutContext'
import { useSession } from '../../../hooks/useSession'
import { ROLE_LABELS } from '../../../services/session'
import AnswerCard from '../components/AnswerCard'
import AuthorInfo from '../components/AuthorInfo'
import EditForm from '../components/EditForm'
import ModerationDialog from '../components/ModerationDialog'
import ReplyForm from '../components/ReplyForm'
import { useQuestion } from '../hooks/useQuestion'
import { answersLabel, forumService, roleOf } from '../services/forumService'
import type { ModerationAction } from '../types/forum'

interface ModerationTarget {
    target: 'question' | 'answer'
    id: number
    action: ModerationAction
}

const MODERATION_DONE = {
    question: { hide: 'Pregunta ocultada con motivo.', restore: 'Pregunta restaurada.' },
    answer: { hide: 'Respuesta ocultada con motivo.', restore: 'Respuesta restaurada.' },
}

function Container({ children }: { children: ReactNode }) {
    return <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 pt-8 pb-12 lg:gap-8 lg:px-16 lg:pt-12 lg:pb-16">{children}</div>
}

export default function QuestionPage() {
    const { id } = useParams()
    const session = useSession()
    const { openLogin } = useLayout()
    const isAdmin = session?.role === 'admin'
    const { question, reasons, status, reload } = useQuestion(id, isAdmin)
    const [moderation, setModeration] = useState<ModerationTarget | null>(null)
    const [editingQuestion, setEditingQuestion] = useState(false)
    const [notice, setNotice] = useState('')

    if (status === 'not-found') {
        return (
            <Container>
                <div className="flex flex-col items-start gap-4">
                    <p className="text-overline font-bold tracking-[2px] text-text-brand uppercase">Error 404</p>
                    <h1 className="text-[28px]/[34px] font-bold text-text-heading lg:text-h2">Conversación no encontrada</h1>
                    <p className="text-body text-text-secondary">La conversación no existe o ya no está disponible en el foro público.</p>
                    <Link to="/foro" className={buttonClasses('primary')}>Volver al foro</Link>
                </div>
            </Container>
        )
    }

    if (status !== 'ready' || !question) {
        return (
            <Container>
                <h1 className="text-[28px]/[34px] font-bold text-text-heading lg:text-h2">Conversación del foro</h1>
                {status === 'loading'
                    ? <ListState state="loading" loadingText="Cargando conversación…" />
                    : <ListState
                        state="error"
                        title="No se pudo cargar la conversación"
                        message="Ha habido un problema al cargar la pregunta y sus respuestas. Comprueba la conexión e inténtalo de nuevo."
                        onAction={() => void reload()}
                    />}
            </Container>
        )
    }

    const questionId = question.id
    const userId = session?.userId
    const hidden = question.status === 'hidden'
    const solved = question.status === 'solved'
    const isAuthor = !!session && userId === question.authorId
    const moderatorRole = isAdmin && session?.role ? ROLE_LABELS[session.role] : undefined
    const published = question.answers.filter(answer => answer.status === 'published').length
    const answers = [...question.answers].sort((a, b) =>
        Number(b.id === question.acceptedAnswerId) - Number(a.id === question.acceptedAnswerId) || a.id - b.id)

    function requireUser() {
        if (!userId) throw new Error('No se pudo identificar tu cuenta. Cierra sesión y vuelve a entrar.')
        return userId
    }

    async function reply(content: string) {
        await forumService.createAnswer({ questionId, authorId: requireUser(), content, status: 'published' })
        await reload(true)
    }

    async function moderate(reason: string) {
        if (!moderation) return
        const target = moderation.target === 'question' ? { questionId: moderation.id } : { answerId: moderation.id }
        await forumService.moderate({ moderatorId: requireUser(), action: moderation.action, reason, ...target })
        setNotice(MODERATION_DONE[moderation.target][moderation.action])
        setModeration(null)
        await reload(true)
    }

    return (
        <Container>
            <header className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center gap-2">
                    {question.category && <p className="text-overline font-bold tracking-[2px] text-text-brand uppercase">{question.category.name}</p>}
                    {hidden
                        ? <Badge variant="borrador">Oculta por moderación</Badge>
                        : <Badge variant={solved ? 'solucion' : 'rol'}>{solved ? 'Solucionado' : 'Abierta'}</Badge>}
                </div>
                <h1 className="text-[28px]/[34px] font-bold break-words text-text-heading lg:text-h2">{question.title}</h1>
                <AuthorInfo name={question.author?.name} role={roleOf(question.authorId, session)} date={question.createdAt} />
            </header>

            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
                <div className="flex min-w-0 flex-1 flex-col gap-6 lg:max-w-[840px]">
                    <p aria-live="polite" className="sr-only">{notice}</p>
                    {notice && <p aria-hidden className="rounded-md bg-state-success-surface px-3 py-2 text-body-sm font-semibold text-state-success">✓ {notice}</p>}
                    {hidden && (
                        <p className="rounded-md border-l-4 border-state-warning bg-state-warning-surface p-4 text-body-sm font-semibold text-state-on-warning">
                            Esta pregunta no se muestra en el foro público.
                            {reasons.get(`question-${question.id}`) && ` Motivo: ${reasons.get(`question-${question.id}`)}.`}
                        </p>
                    )}

                    <section aria-labelledby="pregunta-titulo" className="flex flex-col gap-3 rounded-2xl border border-border-default bg-surface-default p-6">
                        <div className="flex items-center justify-between gap-3">
                            <h2 id="pregunta-titulo" className="text-overline font-bold tracking-[2px] text-text-brand uppercase">Pregunta</h2>
                            {isAuthor && !hidden && !editingQuestion && (
                                <Button variant="tertiary" className="-my-1.5" onClick={() => setEditingQuestion(true)}>✎ Editar</Button>
                            )}
                        </div>
                        {editingQuestion
                            ? <EditForm
                                id="pregunta-editar"
                                label="Editar pregunta"
                                initial={question.content}
                                onCancel={() => setEditingQuestion(false)}
                                onSave={async content => {
                                    await forumService.updateQuestion(question.id, { content })
                                    setEditingQuestion(false)
                                    setNotice('Pregunta actualizada.')
                                    await reload(true)
                                }}
                            />
                            : <p className="text-body whitespace-pre-line text-text-primary">{question.content}</p>}
                    </section>

                    <h2 className="text-subtitle font-semibold text-text-heading lg:text-h3">{answersLabel(published)}</h2>
                    {answers.length > 0 && (
                        <ul className="flex flex-col gap-6">
                            {answers.map(answer => (
                                <li key={answer.id}>
                                    <AnswerCard
                                        answer={answer}
                                        accepted={answer.id === question.acceptedAnswerId}
                                        role={roleOf(answer.author?.id, session)}
                                        canAccept={isAuthor && !hidden && answer.id !== question.acceptedAnswerId}
                                        canEdit={!!session && !hidden && answer.author?.id === userId}
                                        moderatorRole={moderatorRole}
                                        hiddenReason={reasons.get(`answer-${answer.id}`)}
                                        onAccept={async () => {
                                            await forumService.updateQuestion(question.id, { acceptedAnswerId: answer.id, status: 'solved' })
                                            setNotice('Respuesta marcada como solución.')
                                            await reload(true)
                                        }}
                                        onEdit={async content => {
                                            await forumService.updateAnswer(answer.id, content)
                                            setNotice('Respuesta actualizada.')
                                            await reload(true)
                                        }}
                                        onModerate={() => setModeration({ target: 'answer', id: answer.id, action: answer.status === 'hidden' ? 'restore' : 'hide' })}
                                    />
                                </li>
                            ))}
                        </ul>
                    )}

                    {!hidden && <ReplyForm signedIn={!!session} onLogin={openLogin} onSubmit={reply} />}
                </div>

                {moderatorRole && (
                    <aside aria-labelledby="moderacion-titulo" className="flex flex-col items-start gap-3 rounded-2xl border border-border-default bg-surface-default p-6 lg:w-[280px] lg:shrink-0">
                        <Badge variant="rol">{moderatorRole}</Badge>
                        <h2 id="moderacion-titulo" className="text-[18px]/[26px] font-semibold text-text-heading lg:text-subtitle">Moderación con motivo</h2>
                        <p className="text-body text-text-secondary">
                            Ocultar o restaurar una aportación exige indicar el motivo. Queda registrado y se conserva la autoría.
                        </p>
                        <p className="text-body-sm text-text-secondary">Este botón actúa sobre la pregunta; cada respuesta tiene su propia acción.</p>
                        <Button variant="secondary" onClick={() => setModeration({ target: 'question', id: question.id, action: hidden ? 'restore' : 'hide' })}>
                            {hidden ? 'Restaurar con motivo' : 'Ocultar con motivo'}
                        </Button>
                    </aside>
                )}
            </div>

            <ModerationDialog
                open={moderation !== null}
                target={moderation?.target ?? 'question'}
                action={moderation?.action ?? 'hide'}
                onClose={() => setModeration(null)}
                onConfirm={moderate}
            />
        </Container>
    )
}
