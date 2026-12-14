import Button from '../../../components/ui/Button'
import DeleteButton from '../../../components/ui/DeleteButton'
import type { ArticleListItem } from '../types/article'
import { ARTICLE_TYPE_LABELS } from './articleLabels'
import ArticleStatusBadge from './ArticleStatusBadge'

export default function ArticleList({ articles, onEdit, onDelete }: {
    articles: ArticleListItem[]
    onEdit: (article: ArticleListItem) => void
    onDelete: (article: ArticleListItem) => void
}) {
    return <ul aria-label="Artículos" className="overflow-hidden rounded-lg border border-border-default bg-surface-default">
        {articles.map(article => <li key={article.id}
            className="flex flex-col gap-3 border-t border-border-default px-4 py-4 first:border-t-0 sm:flex-row sm:items-center sm:gap-4 lg:px-6">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
                <h3 className="text-label font-semibold text-text-primary [overflow-wrap:anywhere]">{article.name}</h3>
                <p className="text-body-sm text-text-secondary [overflow-wrap:anywhere]">
                    {ARTICLE_TYPE_LABELS[article.type] ?? article.type} · {article.categoryName} · Stock: {article.stock} · Actualizado el {new Date(article.updatedAt).toLocaleDateString('es-ES')}
                </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <ArticleStatusBadge status={article.status} />
                <Button variant="tertiary" aria-label={`Editar ${article.name}`} onClick={() => onEdit(article)}>Editar</Button>
                <DeleteButton aria-label={`Eliminar ${article.name}`} onClick={() => onDelete(article)} />
            </div>
        </li>)}
    </ul>
}
