import { useEffect, useState } from 'react'
import { catalogService } from '../../catalog/services/catalogService'
import type { CatalogArticle } from '../../catalog/types/catalog'
import { syncRequestStock } from '../services/requestStore'

export function useRequestArticles() {
    const [articles, setArticles] = useState<Map<number, CatalogArticle>>(() => new Map())

    useEffect(() => {
        let active = true
        catalogService.getArticles()
            .then(list => {
                if (!active) return
                setArticles(new Map(list.map(article => [article.id, article])))
                syncRequestStock(list)
            })
            .catch(() => {})
        return () => { active = false }
    }, [])

    return articles
}
