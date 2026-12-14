import { apiFetch, assetUrl } from '../../../services/api'
import type { ArticleType } from '../../articles/types/article'
import type { CatalogArticle, CatalogArticleDetail, CatalogCategory, CatalogSort, PublishedResource } from '../types/catalog'
import fotoKit from '../../../assets/foto-kit.png'
import fotoComponente from '../../../assets/foto-componente.png'

export const catalogService = {
    getArticles: () => apiFetch<CatalogArticle[]>('/articles?status=published', { method: 'GET' }),

    getArticle: (id: number) => apiFetch<CatalogArticleDetail>(`/articles/${id}`, { method: 'GET' }),

    getCategories: () => apiFetch<CatalogCategory[]>('/article-categories', { method: 'GET' }),

    getPublishedResources: () => apiFetch<PublishedResource[]>('/resources?status=published', { method: 'GET' }),
}

export function placeholderPhoto(type: ArticleType) {
    return type === 'kit' ? fotoKit : fotoComponente
}

export function articlePhoto(article: { type: ArticleType; images?: { url: string }[] }) {
    const first = article.images?.[0]
    return first ? assetUrl(first.url) : placeholderPhoto(article.type)
}

export const ARTICLE_TYPE_LABELS: Record<ArticleType, string> = {
    kit: 'Kit',
    component: 'Componente',
}

export const SORT_LABELS: Record<CatalogSort, string> = {
    'nombre-asc': 'Nombre A-Z',
    'nombre-desc': 'Nombre Z-A',
}

export const RESOURCE_TYPE_LABELS: Record<string, string> = {
    pdf: 'PDF',
    video: 'Vídeo',
    exercise: 'Ejercicio',
    quiz: 'Cuestionario',
    link: 'Enlace externo',
}

export const PLATFORM_LABELS: Record<string, string> = {
    falstad: 'Falstad · CircuitJS',
    wokwi: 'Wokwi',
    tinkercad: 'Tinkercad',
}

export function unitsLabel(count: number) {
    return count === 1 ? '1 unidad' : `${count} unidades`
}
