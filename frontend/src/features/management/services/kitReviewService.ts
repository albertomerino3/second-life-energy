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

export const kitReviewService = {
    async getKits() {
        const kits = await apiFetch<Article[]>('/articles?type=kit', { method: 'GET' })
        const details = await Promise.all(kits.map(kit =>
            apiFetch<KitProposal>(`/articles/${kit.id}`, { method: 'GET' }).catch(() => kit as KitProposal)))
        return details.sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || b.updatedAt.localeCompare(a.updatedAt))
    },

    getReviews: () => articleReviewService.getAll() as Promise<KitReview[]>,

    async review(kit: KitProposal, reviewerId: number, decision: ReviewDecision, comments: string | null) {
        await articleReviewService.create({ articleId: kit.id, reviewerId, decision, comments })
        const status: ArticleStatus = decision === 'approved' ? 'published' : 'returned'
        if (kit.status === status) return
        await apiFetch<Article>(`/articles/${kit.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status }),
        })
    },
}
