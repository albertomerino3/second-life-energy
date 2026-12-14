export const ARTICLE_TYPES = ['kit', 'component'] as const
export const ARTICLE_STATUSES = ['draft', 'in_review', 'published', 'returned'] as const

export type ArticleType = typeof ARTICLE_TYPES[number]
export type ArticleStatus = typeof ARTICLE_STATUSES[number]

export interface Article {
    id: number
    categoryId: number
    createdById: number
    name: string
    description: string
    type: ArticleType
    specifications: string | null
    stock: number
    status: ArticleStatus
    createdAt: string
    updatedAt: string
}

export interface ArticleListItem extends Article {
    categoryName: string
}

export interface ArticlePayload {
    categoryId: number
    name: string
    description: string
    type: ArticleType
    specifications: string | null
    stock: number
}

export interface CategoryOption {
    id: number
    name: string
}
