import type { ArticleStatus, ArticleType } from '../types/article'

export const ARTICLE_TYPE_LABELS: Record<ArticleType, string> = {
    kit: 'Kit',
    component: 'Componente',
}

export const ARTICLE_STATUS_LABELS: Record<ArticleStatus, string> = {
    draft: 'Borrador',
    in_review: 'En revisión',
    published: 'Publicado',
    returned: 'Devuelto',
}
