import { useCallback, useEffect, useState } from 'react'
import { isPublished, libraryService } from '../services/libraryService'
import type { ArticleResourceLink, LibraryResource, LibraryTag, ResourceTagLink } from '../types/library'

interface LibraryData {
    resources: LibraryResource[]
    tags: LibraryTag[]
    resourceTags: ResourceTagLink[]
    articleResources: ArticleResourceLink[]
}

const empty: LibraryData = { resources: [], tags: [], resourceTags: [], articleResources: [] }

export function useLibrary() {
    const [data, setData] = useState<LibraryData>(empty)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [attempt, setAttempt] = useState(0)

    useEffect(() => {
        let active = true
        Promise.all([
            libraryService.getResources(),
            libraryService.getTags(),
            libraryService.getResourceTags(),
            libraryService.getArticleResources(),
        ])
            .then(([resources, tags, resourceTags, articleResources]) => {
                if (!active) return
                setData({ resources: resources.filter(isPublished), tags, resourceTags, articleResources })
                setError('')
            })
            .catch((err: unknown) => {
                if (active) setError(err instanceof Error ? err.message : 'No se pudo cargar la biblioteca.')
            })
            .finally(() => {
                if (active) setLoading(false)
            })
        return () => {
            active = false
        }
    }, [attempt])

    const reload = useCallback(() => {
        setLoading(true)
        setError('')
        setAttempt(value => value + 1)
    }, [])

    return { ...data, loading, error, reload }
}
