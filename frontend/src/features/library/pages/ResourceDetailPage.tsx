import { Link, useParams } from 'react-router-dom'
import Badge from '../../../components/ui/Badge'
import ListState from '../../../components/ui/ListState'
import { buttonClasses } from '../../../components/ui/buttonClasses'
import { useResourceDetail } from '../hooks/useResourceDetail'
import { DIFFICULTY_LABELS, RESOURCE_TYPE_LABELS, formatDate, platformLabel, resourcePhoto, urlHost } from '../services/libraryService'

const container = 'mx-auto max-w-[1280px] px-4 pt-8 pb-12 lg:px-16 lg:pt-12 lg:pb-16'
const newTab = <span className="sr-only"> (se abre en una pestaña nueva)</span>

export default function ResourceDetailPage() {
    const { id } = useParams()
    const resourceId = Number(id)
    const { resource, articles, simulations, loading, error, reload } = useResourceDetail(resourceId)

    if (loading || error) {
        return (
            <div className={container}>
                <h1 className="sr-only">Detalle de recurso</h1>
                {loading
                    ? <ListState state="loading" loadingText="Cargando recurso…" />
                    : <ListState state="error" title="No se pudo cargar el recurso" onAction={reload} />}
            </div>
        )
    }

    if (!resource) {
        return (
            <section className={`${container} flex flex-col items-start gap-4`}>
                <p className="text-overline font-bold tracking-[2px] text-text-brand uppercase">Error 404</p>
                <h1 className="text-[1.625rem] leading-[2.125rem] font-bold text-text-heading lg:text-h2">Recurso no encontrado</h1>
                <p className="text-body text-text-secondary">El recurso no existe o todavía no se ha publicado. Puedes buscar otro en la biblioteca.</p>
                <Link to="/biblioteca" className={buttonClasses('primary')}>Volver a la biblioteca</Link>
            </section>
        )
    }

    const isLink = resource.type === 'link'
    const destinations = [...new Set([...(isLink ? [resource.url] : []), ...simulations.map(simulation => simulation.url)])]
    const details = [
        { label: 'Tema', value: resource.topic },
        ...(articles.length ? [{
            label: 'Relacionado',
            value: articles.map((article, index) => (
                <span key={article.id}>
                    {index > 0 && ', '}
                    <Link to={`/catalogo/${article.id}`} className="text-text-link underline underline-offset-2 hover:text-action-primary-hover">{article.name}</Link>
                </span>
            )),
        }] : []),
        { label: 'Dificultad', value: DIFFICULTY_LABELS[resource.difficulty] },
        ...(isLink ? [{ label: 'Destino', value: urlHost(resource.url) }] : []),
        { label: 'Fecha de publicación', value: formatDate(resource.publishedAt) },
        ...(resource.author ? [{ label: 'Autoría', value: resource.author.name }] : []),
        ...(resource.tags?.length ? [{ label: 'Etiquetas', value: resource.tags.map(tag => tag.name).join(', ') }] : []),
    ]

    return (
        <div className={container}>
            <article className="flex flex-col overflow-hidden rounded-lg border border-border-default bg-surface-default lg:flex-row">
                <div className="relative h-[220px] shrink-0 bg-surface-muted lg:h-auto lg:min-h-[382px] lg:w-[520px]">
                    <img src={resourcePhoto(resource.type)} alt="" className="absolute inset-0 size-full object-cover" />
                    <div className="absolute top-2 left-2 flex flex-wrap gap-2 lg:top-3 lg:left-3">
                        {resource.type === 'pdf' && <Badge variant="pdf-demo" />}
                        {isLink && <Badge variant="enlace-externo" />}
                        {!isLink && resource.type !== 'pdf' && <Badge variant="tipo">{RESOURCE_TYPE_LABELS[resource.type]}</Badge>}
                    </div>
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-3 p-5 lg:gap-4 lg:p-8">
                    <h1 className="text-[1.625rem] leading-[2.125rem] font-bold text-text-heading lg:text-h2">{resource.title}</h1>
                    <p className="text-body text-text-secondary">{resource.description}</p>
                    <dl className="flex flex-col gap-1 text-body-sm">
                        {details.map(detail => (
                            <div key={detail.label} className="flex flex-wrap gap-1">
                                <dt className="text-text-secondary">{detail.label}:</dt>
                                <dd className="text-text-primary">{detail.value}</dd>
                            </div>
                        ))}
                    </dl>
                    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-3 sm:gap-y-2">
                        <a href={resource.url} target="_blank" rel="noreferrer" className={buttonClasses('primary', 'w-full sm:w-auto')}>
                            {isLink ? 'Abrir enlace ↗' : 'Abrir recurso'}{newTab}
                        </a>
                        {simulations.map(simulation => (
                            <a key={simulation.id} href={simulation.url} target="_blank" rel="noreferrer" className={buttonClasses('secondary', 'w-full sm:w-auto')}>
                                {simulations.length > 1 ? `${simulation.title} en ${platformLabel(simulation.platform)} ↗` : `Practicar en ${platformLabel(simulation.platform)} ↗`}{newTab}
                            </a>
                        ))}
                    </div>
                    {destinations.map(url => (
                        <p key={url} className="text-body-sm font-semibold break-words text-text-secondary">Destino externo: {url} · se abre en una pestaña nueva</p>
                    ))}
                    {!isLink && (
                        <p className="flex items-center gap-2 rounded-md bg-state-info-surface px-3 py-2 text-body-sm font-semibold text-state-info">
                            <span aria-hidden="true">ⓘ</span>
                            <span className="flex-1">Recurso de demostración · No se descarga ningún archivo real.</span>
                        </p>
                    )}
                </div>
            </article>
        </div>
    )
}
