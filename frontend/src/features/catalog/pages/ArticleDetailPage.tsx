import { Link, useParams } from 'react-router-dom'
import ListState from '../../../components/ui/ListState'
import { buttonClasses } from '../../../components/ui/buttonClasses'
import ArticleDetail from '../components/ArticleDetail'
import Breadcrumb from '../components/Breadcrumb'
import { useArticleDetail } from '../hooks/useArticleDetail'

const baseCrumbs = [
    { label: 'Inicio', to: '/' },
    { label: 'Catálogo', to: '/catalogo' },
]

export default function ArticleDetailPage() {
    const { id } = useParams()
    const { status, article, published, resourceIds, reload } = useArticleDetail(Number(id))

    if (status === 'ready' && article) {
        return <ArticleDetail key={article.id} article={article} published={published} resourceIds={resourceIds} />
    }

    if (status === 'not-found') {
        return (
            <section className="mx-auto flex max-w-[1280px] flex-col items-start gap-4 px-4 py-16 lg:px-16">
                <p className="text-overline font-bold tracking-[2px] text-text-brand uppercase">Error 404</p>
                <h1 className="text-[1.625rem] leading-[2.125rem] font-bold text-text-heading lg:text-h2">Artículo no encontrado</h1>
                <p className="text-body text-text-secondary">El artículo que buscas no existe o no está publicado en el catálogo.</p>
                <Link to="/catalogo" className={buttonClasses('primary')}>Volver al catálogo</Link>
            </section>
        )
    }

    return (
        <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 pt-4 pb-12 lg:gap-8 lg:px-16 lg:pt-8 lg:pb-16">
            <div className="flex flex-col gap-2">
                <Breadcrumb items={[...baseCrumbs, { label: 'Ficha' }]} />
                <h1 className={status === 'error' ? 'sr-only' : 'h-[34px] w-3/4 max-w-[480px] rounded-sm bg-surface-muted lg:h-11'}>
                    <span className="sr-only">Ficha del artículo</span>
                </h1>
            </div>
            {status === 'error'
                ? <ListState state="error" title="No se pudo cargar la ficha" message="Ha habido un problema al cargar el artículo. Comprueba la conexión e inténtalo de nuevo." onAction={reload} />
                : (
                    <div aria-busy="true" className="flex flex-col gap-6 lg:flex-row lg:gap-10 lg:rounded-[16px] lg:border lg:border-border-default lg:bg-surface-default lg:p-6">
                        <p aria-live="polite" className="sr-only">Cargando ficha…</p>
                        <div className="h-60 rounded-lg bg-surface-muted lg:h-[400px] lg:w-[596px] lg:shrink-0" />
                        <div className="flex flex-1 flex-col gap-3">
                            <div className="h-4 w-40 rounded-sm bg-surface-muted" />
                            <div className="h-40 rounded-lg bg-surface-muted" />
                            <div className="h-4 w-48 rounded-sm bg-surface-muted" />
                            <div className="h-32 rounded-lg bg-surface-muted" />
                            <div className="h-11 rounded-md bg-surface-muted" />
                        </div>
                    </div>
                )}
        </div>
    )
}
