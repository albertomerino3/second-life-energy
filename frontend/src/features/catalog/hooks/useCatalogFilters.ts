import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { AvailabilityParam, CatalogArticle, CatalogCategory, CatalogSort, CategoryFilterGroup, FilterOption, TypeParam } from '../types/catalog'

type ListKey = 'tipo' | 'disponibilidad' | 'categoria'

const TYPE_OPTIONS: { value: TypeParam; label: string }[] = [
    { value: 'componente', label: 'Componentes' },
    { value: 'kit', label: 'Kits' },
]

const AVAILABILITY_OPTIONS: { value: AvailabilityParam; label: string }[] = [
    { value: 'disponible', label: 'Disponible' },
    { value: 'agotado', label: 'Agotado' },
]

export function normalizeText(text: string) {
    return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

function typeParam(article: CatalogArticle): TypeParam {
    return article.type === 'kit' ? 'kit' : 'componente'
}

function availabilityParam(article: CatalogArticle): AvailabilityParam {
    return article.stock > 0 ? 'disponible' : 'agotado'
}

function readParams(params: URLSearchParams) {
    return {
        query: params.get('q') ?? '',
        types: params.getAll('tipo'),
        availability: params.getAll('disponibilidad'),
        categoryIds: params.getAll('categoria').map(Number).filter(Number.isInteger),
        sort: (params.get('orden') === 'nombre-desc' ? 'nombre-desc' : 'nombre-asc') as CatalogSort,
    }
}

export function useCatalogFilters(articles: CatalogArticle[], categories: CatalogCategory[]) {
    const [params, setParams] = useSearchParams()
    const paramsKey = params.toString()

    const computed = useMemo(() => {
        const { query, types, availability, categoryIds, sort } = readParams(new URLSearchParams(paramsKey))
        const search = normalizeText(query.trim())
        const byQuery = (article: CatalogArticle) => !search
            || normalizeText(`${article.name} ${article.description} ${article.specifications ?? ''} ${article.category.name}`).includes(search)
        const byType = (article: CatalogArticle) => types.length === 0 || types.includes(typeParam(article))
        const byAvailability = (article: CatalogArticle) => availability.length === 0 || availability.includes(availabilityParam(article))
        const byCategory = (article: CatalogArticle) => categoryIds.length === 0 || categoryIds.includes(article.categoryId)

        const results = articles
            .filter(article => byQuery(article) && byType(article) && byAvailability(article) && byCategory(article))
            .sort((a, b) => sort === 'nombre-desc' ? b.name.localeCompare(a.name, 'es') : a.name.localeCompare(b.name, 'es'))

        const forType = articles.filter(article => byQuery(article) && byAvailability(article) && byCategory(article))
        const forAvailability = articles.filter(article => byQuery(article) && byType(article) && byCategory(article))
        const forCategory = articles.filter(article => byQuery(article) && byType(article) && byAvailability(article))

        const typeOptions: FilterOption<TypeParam>[] = TYPE_OPTIONS.map(option => ({
            ...option,
            count: forType.filter(article => typeParam(article) === option.value).length,
            checked: types.includes(option.value),
        }))

        const availabilityOptions: FilterOption<AvailabilityParam>[] = AVAILABILITY_OPTIONS.map(option => ({
            ...option,
            count: forAvailability.filter(article => availabilityParam(article) === option.value).length,
            checked: availability.includes(option.value),
        }))

        const countIn = (ids: number[]) => forCategory.filter(article => ids.includes(article.categoryId)).length
        const categoryGroups: CategoryFilterGroup[] = categories
            .filter(category => category.parentCategoryId === null)
            .map(parent => {
                const children = categories
                    .filter(category => category.parentCategoryId === parent.id)
                    .sort((a, b) => a.name.localeCompare(b.name, 'es'))
                const ids = [parent.id, ...children.map(child => child.id)]
                return {
                    id: parent.id,
                    name: parent.name,
                    ids,
                    count: countIn(ids),
                    checked: children.length > 0 ? children.every(child => categoryIds.includes(child.id)) : categoryIds.includes(parent.id),
                    children: children.map(child => ({
                        value: child.id,
                        label: child.name,
                        count: countIn([child.id]),
                        checked: categoryIds.includes(child.id),
                    })),
                }
            })

        const activeCount = types.length + availability.length + categoryIds.length + (query.trim() ? 1 : 0)

        return { query, sort, activeCount, results, typeOptions, availabilityOptions, categoryGroups }
    }, [articles, categories, paramsKey])

    function update(change: (next: URLSearchParams) => void, replace = false) {
        setParams(previous => {
            const next = new URLSearchParams(previous)
            change(next)
            return next
        }, { replace })
    }

    function setQuery(value: string) {
        update(next => {
            if (value.trim()) next.set('q', value)
            else next.delete('q')
        }, true)
    }

    function toggle(key: ListKey, values: (string | number)[], checked: boolean) {
        const changed = values.map(String)
        update(next => {
            const kept = next.getAll(key).filter(item => !changed.includes(item))
            next.delete(key)
            const list = checked ? [...kept, ...changed] : kept
            list.forEach(item => next.append(key, item))
        })
    }

    function setSort(value: CatalogSort) {
        update(next => {
            if (value === 'nombre-asc') next.delete('orden')
            else next.set('orden', value)
        })
    }

    function clear() {
        update(next => {
            next.delete('q')
            next.delete('tipo')
            next.delete('disponibilidad')
            next.delete('categoria')
        })
    }

    return { ...computed, setQuery, toggle, setSort, clear }
}

export type CatalogFilters = ReturnType<typeof useCatalogFilters>
