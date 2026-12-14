import { useState } from 'react'
import Button from '../../../components/ui/Button'
import Dialog from '../../../components/ui/Dialog'
import ListState from '../../../components/ui/ListState'
import ProductCard from '../../../components/ui/ProductCard'
import { useRequestLines } from '../../request/hooks/useRequestLines'
import { maxQuantity } from '../../request/services/requestStore'
import FilterPanel from '../components/FilterPanel'
import LimitNotice from '../components/LimitNotice'
import RequestStatus from '../components/RequestStatus'
import SortMenu from '../components/SortMenu'
import { useAddToRequest } from '../hooks/useAddToRequest'
import { useCatalogData } from '../hooks/useCatalogData'
import { useCatalogFilters } from '../hooks/useCatalogFilters'
import { ARTICLE_TYPE_LABELS, articlePhoto, placeholderPhoto } from '../services/catalogService'
import type { CatalogArticle } from '../types/catalog'

function cardDetails(article: CatalogArticle) {
    return [
        { label: 'Categoría', value: article.category.name },
        ...(article.specifications ? [{ label: 'Especificación', value: article.specifications }] : []),
        { label: 'Descripción', value: article.description },
    ]
}

export default function CatalogPage() {
    const { articles, categories, status, reload } = useCatalogData()
    const filters = useCatalogFilters(articles, categories)
    const { notice, add } = useAddToRequest()
    const lines = useRequestLines()
    const [filtersOpen, setFiltersOpen] = useState(false)
    const count = filters.results.length

    let content
    if (status === 'loading') {
        content = <ListState state="loading" loadingText="Cargando catálogo…" />
    } else if (status === 'error') {
        content = <ListState state="error" title="No se pudo cargar el catálogo" onAction={reload} />
    } else if (count === 0) {
        content = <ListState state="empty" onAction={filters.clear} />
    } else {
        content = (
            <ul className="flex flex-col gap-4 lg:gap-6">
                {filters.results.map(article => {
                    const inRequest = lines.find(line => line.articleId === article.id)?.quantity ?? 0
                    const limit = maxQuantity(article.type, article.stock)
                    const atLimit = limit > 0 && inRequest >= limit
                    return (
                        <li key={article.id}>
                            <ProductCard
                                title={article.name}
                                href={`/catalogo/${article.id}`}
                                photo={articlePhoto(article)}
                                fallbackPhoto={placeholderPhoto(article.type)}
                                typeLabel={ARTICLE_TYPE_LABELS[article.type]}
                                available={article.stock > 0}
                                details={cardDetails(article)}
                                onAdd={() => add(article)}
                                addLabel={atLimit ? 'Límite alcanzado' : 'Añadir a mi solicitud'}
                            />
                        </li>
                    )
                })}
            </ul>
        )
    }

    return (
        <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 pt-8 pb-12 lg:px-16 lg:pt-12">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:gap-4">
                <h1 className="text-[1.625rem] leading-[2.125rem] font-bold text-text-heading lg:flex-1 lg:text-h2">Catálogo de kits y componentes</h1>
                <div className="flex gap-2 lg:w-60">
                    <button type="button" aria-haspopup="dialog" onClick={() => setFiltersOpen(true)}
                        className="flex h-14 flex-1 items-center justify-center rounded-md border-2 border-action-secondary bg-surface-default px-4 text-label font-semibold text-action-secondary hover:bg-action-ghost-active lg:hidden">
                        Filtros{filters.activeCount > 0 && ` (${filters.activeCount})`}
                    </button>
                    <SortMenu value={filters.sort} onChange={filters.setSort} className="min-w-0 flex-1" />
                </div>
            </div>

            <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
                <aside aria-label="Filtros del catálogo" className="hidden w-[264px] shrink-0 lg:block">
                    <FilterPanel filters={filters} />
                </aside>
                <section aria-label="Resultados del catálogo" aria-busy={status === 'loading'} className="flex min-w-0 flex-1 flex-col gap-4 lg:gap-6">
                    <div className="flex flex-col-reverse gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <p aria-live="polite" className="text-body-sm font-semibold text-text-secondary">
                            {status === 'ready' && (count === 1 ? '1 artículo' : `${count} artículos`)}
                        </p>
                        <LimitNotice>Máximo 1 unidad por kit y 10 unidades por componente · Simulación sin pagos</LimitNotice>
                    </div>
                    <RequestStatus notice={notice} />
                    {content}
                </section>
            </div>

            <Dialog title="Filtros" open={filtersOpen} onClose={() => setFiltersOpen(false)}
                footer={<Button variant="secondary" onClick={filters.clear} className="w-full">Limpiar filtros</Button>}>
                <p aria-live="polite" className="text-body-sm font-semibold text-text-secondary">
                    {status === 'ready' && (count === 1 ? '1 artículo encontrado' : `${count} artículos encontrados`)}
                </p>
                <FilterPanel filters={filters} showClear={false} />
            </Dialog>
        </div>
    )
}
