import type { CatalogArticle } from '../../catalog/types/catalog'

export interface HomeResource {
    id: number
    title: string
    type: string
    topic: string
    difficulty: string
    url: string
    status: string
    publishedAt: string | null
    createdAt?: string
}

export interface HomeSimulation {
    id: number
    title: string
}

export interface HomeQuestion {
    id: number
    title: string
    status: 'open' | 'solved' | 'hidden'
    createdAt: string
    category?: { id: number; name: string } | null
    author?: { id: number; name: string } | null
}

export interface HomeAnswer {
    id: number
    questionId: number
    status: string
}

export interface HomeData {
    articles: CatalogArticle[]
    resources: HomeResource[]
    simulations: HomeSimulation[]
    questions: HomeQuestion[]
    answerCounts: Map<number, number>
}
