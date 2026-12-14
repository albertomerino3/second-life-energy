import type { Article, ArticleType } from '../../articles/types/article'

export interface CatalogImage {
    id: number
    url: string
    altText: string
    sortOrder: number
}

export interface CatalogRelated {
    id: number
    name: string
    type: ArticleType
    stock: number
    KitComponent?: { quantity: number }
}

export interface CatalogArticle extends Article {
    category: { id: number; name: string; parentCategory?: { id: number; name: string } | null }
    images: CatalogImage[]
}

export interface CatalogArticleDetail extends CatalogArticle {
    createdBy?: { id: number; name: string }
    components: CatalogRelated[]
    kits: CatalogRelated[]
    resources: { id: number; title: string; type: string; url: string }[]
    simulations: { id: number; title: string; platform: string; url: string }[]
}

export interface CatalogCategory {
    id: number
    name: string
    description: string | null
    parentCategoryId: number | null
    subcategories?: { id: number; name: string }[]
}

export type CatalogSort = 'nombre-asc' | 'nombre-desc'

export type TypeParam = 'kit' | 'componente'

export type AvailabilityParam = 'disponible' | 'agotado'

export interface FilterOption<T> {
    value: T
    label: string
    count: number
    checked: boolean
}

export interface CategoryFilterGroup {
    id: number
    name: string
    ids: number[]
    count: number
    checked: boolean
    children: FilterOption<number>[]
}

export interface PublishedResource {
    id: number
    status: string
}

export interface RequestNotice {
    id: number
    tone: 'success' | 'limit'
    text: string
}
