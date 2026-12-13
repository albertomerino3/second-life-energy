import { useCallback, useEffect, useState } from 'react'
import { catalogService } from '../services/catalogService'
import type { CatalogArticle, CatalogCategory } from '../types/catalog'

export function useCatalogData() {
    const [articles, setArticles] = useState<CatalogArticle[]>([])
    const [categories, setCategories] = useState<CatalogCategory[]>([])
    const [status, setStatus] = useState<'loading' | 'error' | 'ready'>('loading')

    const load = useCallback(() => Promise.all([catalogService.getArticles(), catalogService.getCategories()])
        .then(([articleList, categoryList]) => {
            setArticles(articleList.filter(article => article.status === 'published'))
            setCategories(categoryList)
            setStatus('ready')
        })
        .catch(() => setStatus('error')), [])

    useEffect(() => { void load() }, [load])

    const reload = useCallback(() => {
        setStatus('loading')
        void load()
    }, [load])

    return { articles, categories, status, reload }
}
