import type { ArticleType } from '../../articles/types/article'

export interface RequestLine {
    articleId: number
    name: string
    type: ArticleType
    categoryName: string
    stock: number
    quantity: number
}

export interface RequestContact {
    contactName: string
    contactEmail: string
    notes: string
}

export interface CreatedRequest {
    id: number
    reference: string
    contactName: string
    contactEmail: string
    notes: string | null
    status: string
    createdAt: string
}
