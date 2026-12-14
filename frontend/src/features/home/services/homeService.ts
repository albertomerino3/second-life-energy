import { apiFetch } from '../../../services/api'
import { catalogService } from '../../catalog/services/catalogService'
import type { HomeAnswer, HomeData, HomeQuestion, HomeResource, HomeSimulation } from '../types/home'

export const DIFFICULTY_LABELS: Record<string, string> = {
    beginner: 'Básico',
    intermediate: 'Intermedio',
    advanced: 'Avanzado',
}

export const FREQUENT_SEARCHES = ['Arduino', 'LED', 'Resistencias', 'Sensores']

function newest<T extends { id: number }>(items: T[], date: (item: T) => string | null | undefined) {
    return [...items].sort((a, b) => (date(b) ?? '').localeCompare(date(a) ?? '') || b.id - a.id)
}

export const homeService = {
    async getData(): Promise<HomeData> {
        const [articles, resources, simulations, questions, answers] = await Promise.all([
            catalogService.getArticles(),
            apiFetch<HomeResource[]>('/resources?status=published', { method: 'GET' }),
            apiFetch<HomeSimulation[]>('/simulations', { method: 'GET' }),
            apiFetch<HomeQuestion[]>('/questions', { method: 'GET' }),
            apiFetch<HomeAnswer[]>('/answers', { method: 'GET' }).catch(() => []),
        ])
        const answerCounts = new Map<number, number>()
        answers.filter(answer => answer.status === 'published')
            .forEach(answer => answerCounts.set(answer.questionId, (answerCounts.get(answer.questionId) ?? 0) + 1))
        return {
            articles: newest(articles.filter(article => article.status === 'published'), article => article.createdAt),
            resources: newest(resources.filter(resource => resource.status === 'published'), resource => resource.publishedAt ?? resource.createdAt),
            simulations,
            questions: newest(questions.filter(question => question.status !== 'hidden'), question => question.createdAt),
            answerCounts,
        }
    },
}
