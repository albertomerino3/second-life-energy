import { apiFetch } from '../../../services/api'
import { articleReviewService } from '../../articleReview/services/articleReview.Service'
import type { ArticleReview, ReviewDecision } from '../../articleReview/types/articleReview'
import type { Article, ArticleStatus } from '../../articles/types/article'

export interface KitProposal extends Article {
    createdBy?: { id: number; name: string }
    components?: { id: number; name: string; KitComponent?: { quantity: number } }[]
}

export interface KitReview extends ArticleReview {
    reviewer?: { id: number; name: string }
}

const STATUS_ORDER: Record<ArticleStatus, number> = { in_review: 0, returned: 1, draft: 2, published: 3 }

const json = { 'Content-Type': 'application/json' }

export const kitReviewService = {
    async getKits() {
        const kits = await apiFetch<Article[]>('/articles?type=kit', { method: 'GET' })
        const details = await Promise.all(kits.map(kit =>
            apiFetch<KitProposal>(`/articles/${kit.id}`, { method: 'GET' }).catch(() => kit as KitProposal)))
        return details.sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || b.updatedAt.localeCompare(a.updatedAt))
    },

    getReviews: () => articleReviewService.getAll() as Promise<KitReview[]>,

    review: (kit: KitProposal, decision: ReviewDecision, comments: string | null) => apiFetch<KitReview>('/article-reviews', {
        headers: json,
        method: 'POST',
        body: JSON.stringify({ articleId: kit.id, decision, comments }),
    }),

    sendToReview: (kit: KitProposal) => apiFetch<Article>(`/articles/${kit.id}`, {
        headers: json,
        method: 'PUT',
        body: JSON.stringify({ status: 'in_review' }),
    }),
}
