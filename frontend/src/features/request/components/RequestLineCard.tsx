import { Link } from 'react-router-dom'
import Badge from '../../../components/ui/Badge'
import DeleteButton from '../../../components/ui/DeleteButton'
import QuantitySelector from '../../../components/ui/QuantitySelector'
import { ARTICLE_TYPE_LABELS, articlePhoto, placeholderPhoto } from '../../catalog/services/catalogService'
import type { CatalogArticle } from '../../catalog/types/catalog'
import { maxQuantity, setRequestQuantity } from '../services/requestStore'
import type { RequestLine } from '../types/request'

interface RequestLineCardProps {
    line: RequestLine
    article?: CatalogArticle
    onRemove: (line: RequestLine) => void
}

export default function RequestLineCard({ line, article, onRemove }: RequestLineCardProps) {
    const href = `/catalogo/${line.articleId}`
    const fallbackPhoto = placeholderPhoto(line.type)
    const max = maxQuantity(line.type, line.stock)
    const available = max > 0
    const isKit = line.type === 'kit'
    const name = article?.name ?? line.name

    return (
        <article className="flex flex-col overflow-hidden rounded-lg border border-border-default bg-surface-default lg:min-h-40 lg:flex-row lg:items-stretch lg:gap-5 lg:pr-5">
            <Link to={href} tabIndex={-1} aria-hidden className="relative block h-40 w-full shrink-0 bg-surface-muted lg:h-auto lg:w-[220px]">
                <img
                    src={article ? articlePhoto(article) : fallbackPhoto}
                    alt=""
                    loading="lazy"
                    onError={event => {
                        const image = event.currentTarget
                        if (image.dataset.fallback) return
                        image.dataset.fallback = 'true'
                        image.src = fallbackPhoto
                    }}
                    className={`absolute inset-0 size-full object-cover ${available ? '' : 'opacity-55'}`}
                />
                <span className="absolute top-2 left-2 flex gap-2">
                    <Badge variant="tipo">{ARTICLE_TYPE_LABELS[line.type]}</Badge>
                    {!available && <Badge variant="agotado" />}
                </span>
            </Link>
            <div className="flex flex-1 flex-col gap-2 p-4 lg:flex-row lg:items-center lg:gap-5 lg:px-0 lg:py-5">
                <div className="flex flex-1 flex-col gap-2 lg:gap-1.5">
                    <h3 className="text-[1.125rem] leading-[1.625rem] font-bold text-text-heading lg:text-catalog">
                        <Link to={href} className="hover:text-text-link hover:underline">{name}</Link>
                    </h3>
                    <dl className="flex flex-col gap-0.5 text-body-sm">
                        <div className="flex flex-wrap gap-1">
                            <dt className="text-text-secondary">Categoría:</dt>
                            <dd className="text-text-primary">{article?.category.name ?? line.categoryName}</dd>
                        </div>
                        {article?.specifications && (
                            <div className="flex flex-wrap gap-1">
                                <dt className="text-text-secondary">Especificación:</dt>
                                <dd className="text-text-primary">{article.specifications}</dd>
                            </div>
                        )}
                    </dl>
                </div>
                <div className={`flex justify-between gap-3 pt-1 lg:w-[180px] lg:shrink-0 lg:flex-col lg:items-start lg:justify-center lg:gap-2 lg:pt-0 ${isKit || !available ? 'items-center' : 'items-end'}`}>
                    {!available
                        ? <p className="text-body-sm text-text-secondary">Sin unidades disponibles ahora mismo</p>
                        : isKit
                            ? <p className="flex gap-2 text-body text-text-primary"><span>Cantidad:</span><span>1 kit</span></p>
                            : <QuantitySelector value={line.quantity} max={max} kind={line.type} onChange={value => setRequestQuantity(line.articleId, value)} />}
                    <DeleteButton aria-label={`Eliminar ${name} de tu solicitud`} onClick={() => onRemove(line)} className="shrink-0 lg:w-40" />
                </div>
            </div>
        </article>
    )
}
