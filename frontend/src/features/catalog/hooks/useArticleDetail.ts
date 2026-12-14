import { useCallback, useEffect, useState } from 'react'
import { catalogService } from '../services/catalogService'
import type { CatalogArticle, CatalogArticleDetail } from '../types/catalog'

interface DetailState {
    id: number
    status: 'error' | 'not-found' | 'ready'
    article: CatalogArticleDetail | null
    published: CatalogArticle[]
    resourceIds: number[]
}

async function fetchDetail(id: number): Promise<DetailState> {
    try {
        const [list, detail, resources] = await Promise.all([
            catalogService.getArticles(),
            catalogService.getArticle(id).catch(() => null),
            catalogService.getPublishedResources().catch(() => []),
        ])
        const published = list.filter(article => article.status === 'published')
        const empty = { id, article: null, published: [], resourceIds: [] }
        if (!published.some(article => article.id === id)) return { ...empty, status: 'not-found' }
        if (!detail || detail.status !== 'published') return { ...empty, status: 'error' }
        const resourceIds = resources.filter(resource => resource.status === 'published').map(resource => resource.id)
        return { id, status: 'ready', article: detail, published, resourceIds }
    } catch {
        return { id, status: 'error', article: null, published: [], resourceIds: [] }
    }
}

export function useArticleDetail(id: number) {
    const validId = Number.isInteger(id) && id > 0
    const [data, setData] = useState<DetailState | null>(null)
    const [attempt, setAttempt] = useState(0)

    useEffect(() => {
        if (!validId) return
        let active = true
        void fetchDetail(id).then(result => { if (active) setData(result) })
        return () => { active = false }
    }, [id, validId, attempt])

    const reload = useCallback(() => {
        setData(null)
        setAttempt(value => value + 1)
    }, [])

    const current = data?.id === id ? data : null
    const status = !validId ? 'not-found' : current?.status ?? 'loading'

    return {
        status,
        article: current?.article ?? null,
        published: current?.published ?? [],
        resourceIds: current?.resourceIds ?? [],
        reload,
    }
}
