import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Dialog from '../../../components/ui/Dialog'
import Button from '../../../components/ui/Button'
import ListState from '../../../components/ui/ListState'
import ResourceCard from '../../../components/ui/ResourceCard'
import { RESOURCE_DIFFICULTIES, RESOURCE_TYPES } from '../../resources/types/resource'
import LibraryFilters from '../components/LibraryFilters'
import type { FilterSection } from '../components/LibraryFilters'
import Pagination from '../components/Pagination'
import SortMenu from '../components/SortMenu'
import { useLibrary } from '../hooks/useLibrary'
import { DIFFICULTY_LABELS, RESOURCE_TYPE_FILTER_LABELS, RESOURCE_TYPE_LABELS, SORT_OPTIONS, formatDate, normalizeText, publishedTime, resourcePhoto, urlHost } from '../services/libraryService'
import type { FilterKey, LibraryFilters as Filters, LibraryResource, SortOrder } from '../types/library'

const PAGE_SIZE = 6
const FILTER_KEYS: FilterKey[] = ['tipo', 'tema', 'dificultad', 'etiqueta']

interface LibraryItem {
    resource: LibraryResource
    related: string
    tagSlugs: string[]
    searchText: string
}

function matches(item: LibraryItem, filters: Filters, ignore?: FilterKey) {
    const query = normalizeText(filters.q)
    if (query && !item.searchText.includes(query)) return false
    if (ignore !== 'tipo' && filters.tipo.length && !filters.tipo.includes(item.resource.type)) return false
    if (ignore !== 'tema' && filters.tema.length && !filters.tema.includes(item.resource.topic)) return false
    if (ignore !== 'dificultad' && filters.dificultad.length && !filters.dificultad.includes(item.resource.difficulty)) return false
    if (ignore !== 'etiqueta' && filters.etiqueta.length && !filters.etiqueta.some(slug => item.tagSlugs.includes(slug))) return false
    return true
}

function countBy(items: LibraryItem[], filters: Filters, key: FilterKey, value: (item: LibraryItem) => string[]) {
    const counts = new Map<string, number>()
    for (const item of items) {
        if (!matches(item, filters, key)) continue
        for (const option of value(item)) counts.set(option, (counts.get(option) ?? 0) + 1)
    }
    return counts
}

function sortItems(items: LibraryItem[], order: SortOrder) {
    const sorted = [...items]
    if (order === 'az' || order === 'za') {
        sorted.sort((a, b) => a.resource.title.localeCompare(b.resource.title, 'es'))
        if (order === 'za') sorted.reverse()
        return sorted
    }
    sorted.sort((a, b) => publishedTime(b.resource) - publishedTime(a.resource) || b.resource.id - a.resource.id)
    if (order === 'antiguos') sorted.reverse()
    return sorted
}

export default function LibraryPage() {
    const { resources, tags, resourceTags, articleResources, loading, error, reload } = useLibrary()
    const [searchParams, setSearchParams] = useSearchParams()
    const [filtersOpen, setFiltersOpen] = useState(false)

    const filters: Filters = {
        q: searchParams.get('q') ?? '',
        tipo: searchParams.getAll('tipo'),
        tema: searchParams.getAll('tema'),
        dificultad: searchParams.getAll('dificultad'),
        etiqueta: searchParams.getAll('etiqueta'),
    }
    const sortParam = searchParams.get('orden')
    const order: SortOrder = SORT_OPTIONS.some(option => option.value === sortParam) ? sortParam as SortOrder : 'recientes'
    const activeCount = FILTER_KEYS.reduce((total, key) => total + filters[key].length, 0) + (filters.q.trim() ? 1 : 0)

    const items = useMemo<LibraryItem[]>(() => {
        const tagSlugById = new Map(tags.map(tag => [tag.id, tag.slug]))
        const tagNameById = new Map(tags.map(tag => [tag.id, tag.name]))
        return resources.map(resource => {
            const tagIds = resourceTags.filter(link => link.resourceId === resource.id).map(link => link.tagId)
            const related = articleResources.filter(link => link.resourceId === resource.id).map(link => link.article.name).join(', ')
            const tagNames = tagIds.map(id => tagNameById.get(id) ?? '')
            return {
                resource,
                related,
                tagSlugs: tagIds.map(id => tagSlugById.get(id) ?? ''),
                searchText: normalizeText([resource.title, resource.description, resource.topic, related, ...tagNames].join(' ')),
            }
        })
    }, [resources, tags, resourceTags, articleResources])

    const filtered = sortItems(items.filter(item => matches(item, filters)), order)
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
    const page = Math.min(Math.max(1, Number(searchParams.get('pagina')) || 1), totalPages)
    const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

    const typeCounts = countBy(items, filters, 'tipo', item => [item.resource.type])
    const topicCounts = countBy(items, filters, 'tema', item => [item.resource.topic])
    const difficultyCounts = countBy(items, filters, 'dificultad', item => [item.resource.difficulty])
    const tagCounts = countBy(items, filters, 'etiqueta', item => item.tagSlugs)
    const topics = [...new Set(resources.map(resource => resource.topic))].sort((a, b) => a.localeCompare(b, 'es'))

    const sections: FilterSection[] = [
        { key: 'tipo', title: 'Tipo de recurso', selected: filters.tipo, options: RESOURCE_TYPES.map(type => ({ value: type, label: RESOURCE_TYPE_FILTER_LABELS[type], count: typeCounts.get(type) ?? 0 })) },
        { key: 'tema', title: 'Tema', selected: filters.tema, options: topics.map(topic => ({ value: topic, label: topic, count: topicCounts.get(topic) ?? 0 })) },
        { key: 'dificultad', title: 'Dificultad', selected: filters.dificultad, options: RESOURCE_DIFFICULTIES.map(level => ({ value: level, label: DIFFICULTY_LABELS[level], count: difficultyCounts.get(level) ?? 0 })) },
        { key: 'etiqueta', title: 'Etiquetas', selected: filters.etiqueta, defaultOpen: false, options: tags.map(tag => ({ value: tag.slug, label: tag.name, count: tagCounts.get(tag.slug) ?? 0 })) },
    ]

    const update = (change: (params: URLSearchParams) => void, replace = false) => {
        setSearchParams(current => {
            const next = new URLSearchParams(current)
            change(next)
            next.delete('pagina')
            return next
        }, { replace })
    }

    const setSearch = (value: string) => update(params => {
        if (value) params.set('q', value)
        else params.delete('q')
    }, true)

    const toggle = (key: FilterKey, value: string, checked: boolean) => update(params => {
        const values = params.getAll(key).filter(item => item !== value)
        params.delete(key)
        for (const item of checked ? [...values, value] : values) params.append(key, item)
    })

    const setOrder = (value: SortOrder) => update(params => {
        if (value === 'recientes') params.delete('orden')
        else params.set('orden', value)
    })

    const clearFilters = () => update(params => {
        params.delete('q')
        for (const key of FILTER_KEYS) params.delete(key)
    })

    const setPage = (value: number) => {
        setSearchParams(current => {
            const next = new URLSearchParams(current)
            if (value > 1) next.set('pagina', String(value))
            else next.delete('pagina')
            return next
        })
        document.getElementById('resultados-biblioteca')?.scrollIntoView({ block: 'start' })
    }

    const filterPanel = (withClear: boolean) => (
        <LibraryFilters search={filters.q} sections={sections} onSearch={setSearch} onToggle={toggle} onClear={withClear ? clearFilters : undefined} />
    )

    const results = () => {
        if (loading) return <ListState state="loading" loadingText="Cargando biblioteca…" />
        if (error) return <ListState state="error" title="No se pudo cargar la biblioteca" onAction={reload} />
        if (filtered.length === 0) {
            return activeCount > 0
                ? <ListState state="empty" title="No hay recursos con estos filtros" onAction={clearFilters} />
                : <ListState state="empty" title="Todavía no hay recursos publicados" message="Vuelve más adelante: el profesorado irá publicando guías, ejercicios y enlaces." />
        }
        return (
            <>
                <ul className="flex flex-col gap-6">
                    {visible.map(({ resource, related }) => {
                        const isLink = resource.type === 'link'
                        const details = [
                            { label: 'Tema', value: resource.topic },
                            ...(related ? [{ label: 'Relacionado', value: related }] : []),
                            { label: 'Dificultad', value: DIFFICULTY_LABELS[resource.difficulty] },
                            ...(isLink ? [{ label: 'Destino', value: urlHost(resource.url) }] : []),
                            { label: 'Fecha de publicación', value: formatDate(resource.publishedAt) },
                        ]
                        return (
                            <li key={resource.id}>
                                <ResourceCard title={resource.title} href={`/biblioteca/${resource.id}`} photo={resourcePhoto(resource.type)}
                                    typeLabel={RESOURCE_TYPE_LABELS[resource.type]} details={details} externalUrl={isLink ? resource.url : undefined} badgeVariant={isLink ? 'enlace-externo' : 'tipo'} />
                            </li>
                        )
                    })}
                </ul>
                <Pagination page={page} totalPages={totalPages} onChange={setPage} />
            </>
        )
    }

    return (
        <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 pt-8 pb-12 lg:gap-8 lg:px-16 lg:pt-12 lg:pb-16">
            <div className="flex items-center gap-4">
                <div className="flex flex-1 flex-col gap-6 lg:gap-4">
                    <h1 className="text-[1.625rem] leading-[2.125rem] font-bold text-text-heading lg:text-h2">Biblioteca</h1>
                    <p className="text-body text-text-secondary">Guías, ejercicios y materiales para acompañar cada práctica. Contenidos de demostración para aprender a tu ritmo.</p>
                </div>
                <SortMenu value={order} onChange={setOrder} className="hidden w-60 shrink-0 lg:block" />
            </div>

            <div className="flex gap-2 lg:hidden">
                <button type="button" onClick={() => setFiltersOpen(true)} aria-haspopup="dialog"
                    className="flex h-14 flex-1 items-center justify-center gap-2 rounded-md border-2 border-action-secondary bg-surface-default text-label font-semibold text-action-secondary hover:bg-action-ghost-active">
                    Filtros{activeCount > 0 && <span className="text-body-sm">({activeCount} activos)</span>}
                </button>
                <SortMenu value={order} onChange={setOrder} className="min-w-0 flex-1" />
            </div>

            <div className="flex items-start gap-8">
                <aside aria-label="Filtros de la biblioteca" className="hidden w-[264px] shrink-0 lg:block">
                    {filterPanel(true)}
                </aside>
                <section id="resultados-biblioteca" aria-label="Resultados" aria-busy={loading} className="flex min-w-0 flex-1 scroll-mt-4 flex-col gap-6">
                    <p aria-live="polite" className="text-body-sm font-semibold text-text-secondary empty:hidden">
                        {!loading && !error && `${filtered.length} ${filtered.length === 1 ? 'recurso' : 'recursos'}`}
                    </p>
                    {results()}
                </section>
            </div>

            <div className="flex items-start gap-3 rounded-md border-l-3 border-action-secondary bg-state-info-surface p-4 lg:hidden">
                <span aria-hidden="true" className="text-[1.125rem] leading-[1.625rem] font-semibold text-text-link">ⓘ</span>
                <p className="flex-1 text-body text-text-primary">Los PDF se identifican como demo. Los enlaces externos muestran su destino HTTPS y se abren fuera de Second Life Energy en la futura implementación.</p>
            </div>

            <Dialog title="Filtros" open={filtersOpen} onClose={() => setFiltersOpen(false)} size="md"
                footer={<Button variant="secondary" onClick={clearFilters} className="w-full">Limpiar filtros</Button>}>
                <p aria-live="polite" className="text-body-sm font-semibold text-text-secondary">
                    {filtered.length} {filtered.length === 1 ? 'recurso' : 'recursos'}
                </p>
                {filterPanel(false)}
            </Dialog>
        </div>
    )
}
