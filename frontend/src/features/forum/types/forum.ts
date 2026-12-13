export type QuestionStatus = 'open' | 'solved' | 'hidden'
export type AnswerStatus = 'published' | 'hidden'
export type ModerationAction = 'hide' | 'restore'
export type ForumSort = 'recientes' | 'antiguas'

export interface ForumCategory {
    id: number
    name: string
    description: string | null
}

export interface ForumAuthor {
    id: number
    name: string
}

export interface Question {
    id: number
    categoryId: number
    authorId: number
    acceptedAnswerId: number | null
    title: string
    content: string
    status: QuestionStatus
    createdAt: string
    category?: { id: number; name: string }
    author?: ForumAuthor
}

export interface Answer {
    id: number
    questionId?: number
    authorId?: number
    content: string
    status: AnswerStatus
    createdAt: string
    author?: ForumAuthor
}

export interface QuestionDetail extends Question {
    answers: Answer[]
    acceptedAnswer: { id: number; content: string; authorId: number } | null
}

export interface Moderation {
    id: number
    moderatorId: number
    questionId: number | null
    answerId: number | null
    action: ModerationAction
    reason: string
    createdAt: string
}

export interface QuestionPayload {
    categoryId: number
    authorId: number
    title: string
    content: string
    status: 'open'
}

export interface AnswerPayload {
    questionId: number
    authorId: number
    content: string
    status: 'published'
}

export interface ModerationPayload {
    moderatorId: number
    questionId?: number
    answerId?: number
    action: ModerationAction
    reason: string
}
