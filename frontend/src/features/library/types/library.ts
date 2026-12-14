import type { Resource } from '../../resources/types/resource'
import type { ArticleType } from '../../articles/types/article'

export interface LibraryTag {
    id: number
    name: string
    slug: string
}

export interface LibraryResource extends Resource {
    author?: { id: number; name: string } | null
    tags?: LibraryTag[]
}

export interface ResourceTagLink {
    resourceId: number
    tagId: number
}

export interface ArticleResourceLink {
    articleId: number
    resourceId: number
    article: { id: number; name: string; type: ArticleType }
}

export interface SimulationResourceLink {
    simulationId: number
    resourceId: number
    simulation: { id: number; title: string; platform: string }
}

export interface LibrarySimulation {
    id: number
    title: string
    platform: string
    url: string
}

export type SortOrder = 'recientes' | 'antiguos' | 'az' | 'za'

export type FilterKey = 'tipo' | 'tema' | 'dificultad' | 'etiqueta'

export interface LibraryFilters {
    q: string
    tipo: string[]
    tema: string[]
    dificultad: string[]
    etiqueta: string[]
}

export interface FilterOption {
    value: string
    label: string
    count: number
}
