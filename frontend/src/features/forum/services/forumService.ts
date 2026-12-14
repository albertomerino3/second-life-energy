import { apiFetch } from '../../../services/api'
import { ROLE_LABELS } from '../../../services/session'
import type { Session } from '../../../services/session'
import type { Answer, AnswerPayload, ForumCategory, Moderation, ModerationPayload, Question, QuestionDetail, QuestionPayload } from '../types/forum'

const json = (body: unknown): RequestInit => ({
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
})

export const forumService = {
    getCategories: () => apiFetch<ForumCategory[]>('/forum-categories', {}, true),
    getQuestions: () => apiFetch<Question[]>('/questions', {}, true),
    getAnswers: () => apiFetch<Answer[]>('/answers', {}, true),
    getQuestion: (id: number) => apiFetch<QuestionDetail>(`/questions/${id}`, {}, true),
    getModerations: () => apiFetch<Moderation[]>('/moderations'),
    createQuestion: (payload: QuestionPayload) => apiFetch<Question>('/questions', { method: 'POST', ...json(payload) }),
    updateQuestion: (id: number, changes: Partial<Pick<Question, 'content' | 'acceptedAnswerId' | 'status'>>) =>
        apiFetch<QuestionDetail>(`/questions/${id}`, { method: 'PUT', ...json(changes) }),
    createAnswer: (payload: AnswerPayload) => apiFetch<Answer>('/answers', { method: 'POST', ...json(payload) }),
    updateAnswer: (id: number, content: string) => apiFetch<Answer>(`/answers/${id}`, { method: 'PUT', ...json({ content }) }),
    moderate: (payload: ModerationPayload) => apiFetch<Moderation>('/moderations', { method: 'POST', ...json(payload) }),
}

export function formatDate(value: string) {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export function answersLabel(count: number) {
    return `${count} ${count === 1 ? 'respuesta' : 'respuestas'}`
}

export function roleOf(authorId: number | undefined, session: Session | null) {
    return session?.role && authorId !== undefined && session.userId === authorId ? ROLE_LABELS[session.role] : undefined
}

export function isNotFound(error: unknown) {
    return error instanceof Error && /not found|\(404\)/i.test(error.message)
}
