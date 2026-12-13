import { useCallback, useEffect, useMemo, useState } from 'react'
import { articleCategoryService } from '../../articleCategory/services/articleCategory.Service'
import { articleService } from '../services/articleService'
import type { Article, ArticleListItem, ArticlePayload, CategoryOption } from '../types/article'

export function useArticles() {
    const [rawArticles, setRawArticles] = useState<Article[]>([])
    const [categories, setCategories] = useState<CategoryOption[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const load = useCallback(() => Promise.all([articleService.getAll(), articleCategoryService.getAll()])
        .then(([articles, categoryList]) => {
            setRawArticles(articles)
            setCategories(categoryList)
            setError('')
        })
        .catch(() => setError('No se pudieron cargar los artículos.'))
        .finally(() => setLoading(false)), [])

    useEffect(() => { void load() }, [load])

    const reload = useCallback(() => {
        setLoading(true)
        setError('')
        return load()
    }, [load])

    const articles = useMemo<ArticleListItem[]>(() => {
        const names = new Map(categories.map(category => [category.id, category.name]))
        return rawArticles.map(article => ({ ...article, categoryName: names.get(article.categoryId) ?? 'Categoría desconocida' }))
    }, [rawArticles, categories])

    async function saveArticle(id: number | null, payload: ArticlePayload) {
        if (id === null) await articleService.create(payload)
        else await articleService.update(id, payload)
        await load()
    }

    async function deleteArticle(id: number) {
        await articleService.remove(id)
        await load()
    }

    return { articles, categories, loading, error, reload, saveArticle, deleteArticle }
}
