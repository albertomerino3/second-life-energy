import { useState } from 'react'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import QuantitySelector from '../../../components/ui/QuantitySelector'
import { assetUrl } from '../../../services/api'
import { maxQuantity } from '../../request/services/requestStore'
import { useAddToRequest } from '../hooks/useAddToRequest'
import { ARTICLE_TYPE_LABELS, PLATFORM_LABELS, RESOURCE_TYPE_LABELS, articlePhoto, placeholderPhoto, unitsLabel } from '../services/catalogService'
import type { CatalogArticle, CatalogArticleDetail, CatalogRelated } from '../types/catalog'
import ArticleGallery from './ArticleGallery'
import AvailabilityText from './AvailabilityText'
import Breadcrumb from './Breadcrumb'
import InfoBlock from './InfoBlock'
import type { InfoItem } from './InfoBlock'
import LimitNotice from './LimitNotice'
import ListRow from './ListRow'
import RelatedSection from './RelatedSection'
import RequestStatus from './RequestStatus'
import fotoRecurso from '../../../assets/foto-recurso.png'
import fotoSimuladores from '../../../assets/foto-simuladores.png'

interface ArticleDetailProps {
    article: CatalogArticleDetail
    published: CatalogArticle[]
    resourceIds: number[]
}

function splitSpecifications(text: string | null) {
    return (text ?? '').split(/\.\s+|\.$/).map(part => part.trim()).filter(Boolean)
}

function relatedQuantity(item: CatalogRelated) {
    return item.KitComponent?.quantity ?? 1
}

export default function ArticleDetail({ article, published, resourceIds }: ArticleDetailProps) {
    const { notice, add } = useAddToRequest()
    const [quantity, setQuantity] = useState(1)
    const isKit = article.type === 'kit'
    const available = article.stock > 0
    const limit = maxQuantity(article.type, article.stock)
    const typeLabel = ARTICLE_TYPE_LABELS[article.type]
    const fallback = placeholderPhoto(article.type)
    const parent = article.category.parentCategory

    const byId = new Map(published.map(item => [item.id, item]))
    const components = article.components.filter(item => byId.has(item.id))
    const kits = article.kits.filter(item => byId.has(item.id))
    const resources = article.resources.filter(resource => resourceIds.includes(resource.id))
    const totalUnits = components.reduce((sum, item) => sum + relatedQuantity(item), 0)

    const images = [...article.images]
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((image, index) => ({
            src: assetUrl(image.url),
            alt: image.altText || article.name,
            label: index === 0 ? 'Vista general' : `Vista ${index + 1}`,
        }))
    const gallery = images.length > 0 ? images : [{ src: fallback, alt: article.name, label: 'Vista general' }]

    const about: InfoItem[] = [
        { label: 'Tipo', value: typeLabel },
        { label: 'Categoría', value: parent ? `${parent.name} › ${article.category.name}` : article.category.name },
        isKit
            ? { label: 'Incluye', value: components.length > 0 ? `${components.length === 1 ? '1 componente' : `${components.length} componentes`} · ${unitsLabel(totalUnits)}` : 'Componentes pendientes de publicar' }
            : { label: 'Forma parte de', value: kits.length === 1 ? '1 kit' : `${kits.length} kits` },
        { label: 'Disponibilidad', value: <><AvailabilityText available={available} />{available && <span className="font-normal text-text-secondary"> · {unitsLabel(article.stock)} en stock</span>}</> },
        ...(article.createdBy ? [{ label: 'Publicado por', value: article.createdBy.name }] : []),
    ]
    const specifications = splitSpecifications(article.specifications).map(value => ({ value }))

    const crumbs = [
        { label: 'Inicio', to: '/' },
        { label: 'Catálogo', to: '/catalogo' },
        { label: article.category.name, to: `/catalogo?categoria=${article.category.id}` },
        { label: article.name },
    ]

    return (
        <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 pt-4 pb-12 lg:gap-8 lg:px-16 lg:pt-8 lg:pb-16">
            <div className="flex flex-col gap-2">
                <Breadcrumb items={crumbs} />
                <header className="flex flex-col gap-4">
                    <h1 className="text-[1.625rem] leading-[2.125rem] font-bold text-text-heading lg:text-h2">{article.name}</h1>
                    <p className="text-body text-text-secondary">{article.description}</p>
                </header>
            </div>

            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-10 lg:rounded-[16px] lg:border lg:border-border-default lg:bg-surface-default lg:p-6">
                <ArticleGallery images={gallery} fallback={fallback} available={available} />
                <div className="flex min-w-0 flex-1 flex-col gap-4">
                    <InfoBlock title={isKit ? 'Sobre el kit' : 'Sobre el componente'} items={about} />
                    {specifications.length > 0 && <InfoBlock title="Especificaciones técnicas" items={specifications} />}
                    {isKit
                        ? (
                            <p className="flex gap-2 text-body text-text-primary">
                                <span>Cantidad:</span>
                                <span>{available ? '1 kit' : '0 kits · agotado'}</span>
                            </p>
                        )
                        : <QuantitySelector value={quantity} max={Math.max(1, limit)} kind="component" onChange={setQuantity} disabled={!available} />}
                    <LimitNotice>
                        {isKit ? 'Máximo 1 unidad por kit' : 'Máximo 10 unidades por componente'} · Simulación sin pagos ni compromiso de entrega
                    </LimitNotice>
                    <Button onClick={() => add(article, isKit ? 1 : quantity)} disabled={!available} className="w-full">
                        {available ? 'Añadir a mi solicitud' : 'No disponible'}
                    </Button>
                    <RequestStatus notice={notice} />
                </div>
            </div>

            <div className="grid gap-8 lg:grid-cols-2 lg:gap-x-8 lg:gap-y-10">
                {isKit
                    ? (
                        <RelatedSection title="Componentes incluidos" isEmpty={components.length === 0} empty="Este kit todavía no tiene componentes publicados en el catálogo.">
                            {components.map(item => {
                                const related = byId.get(item.id)
                                return (
                                    <ListRow key={item.id} to={`/catalogo/${item.id}`} title={item.name}
                                        detail={`${unitsLabel(relatedQuantity(item))} en el kit${related ? ` · ${related.category.name}` : ''}`}
                                        photo={related ? articlePhoto(related) : placeholderPhoto(item.type)} fallbackPhoto={placeholderPhoto(item.type)}
                                        status={<AvailabilityText available={item.stock > 0} />} />
                                )
                            })}
                        </RelatedSection>
                    )
                    : (
                        <RelatedSection title="Kits que lo incluyen" isEmpty={kits.length === 0} empty="Este componente no forma parte de ningún kit publicado.">
                            {kits.map(item => {
                                const related = byId.get(item.id)
                                return (
                                    <ListRow key={item.id} to={`/catalogo/${item.id}`} title={item.name}
                                        detail={`Usa ${unitsLabel(relatedQuantity(item))}${related ? ` · ${related.category.name}` : ''}`}
                                        photo={related ? articlePhoto(related) : placeholderPhoto(item.type)} fallbackPhoto={placeholderPhoto(item.type)}
                                        status={<AvailabilityText available={item.stock > 0} />} />
                                )
                            })}
                        </RelatedSection>
                    )}
                <RelatedSection title="Recursos relacionados" isEmpty={resources.length === 0} empty="Todavía no hay recursos de la biblioteca vinculados a este artículo.">
                    {resources.map(resource => (
                        <ListRow key={resource.id} to={`/biblioteca/${resource.id}`} title={resource.title}
                            detail={RESOURCE_TYPE_LABELS[resource.type] ?? resource.type} photo={fotoRecurso} arrow />
                    ))}
                </RelatedSection>
                <RelatedSection title="Simulaciones" isEmpty={article.simulations.length === 0} empty="Todavía no hay simulaciones vinculadas a este artículo.">
                    {article.simulations.map(simulation => (
                        <ListRow key={simulation.id} to="/simuladores" title={simulation.title}
                            detail={PLATFORM_LABELS[simulation.platform] ?? simulation.platform} photo={fotoSimuladores}
                            status={<Badge variant="simulacion" />} arrow />
                    ))}
                </RelatedSection>
            </div>
        </div>
    )
}
