import { useCallback, useEffect, useState } from 'react'
import { isPublished, libraryService } from '../services/libraryService'
import type { ArticleResourceLink, LibraryResource, LibrarySimulation } from '../types/library'

interface ResourceDetail {
    resource: LibraryResource | null
    articles: ArticleResourceLink['article'][]
    simulations: LibrarySimulation[]
}

const empty: ResourceDetail = { resource: null, articles: [], simulations: [] }

export function useResourceDetail(id: number) {
    const [detail, setDetail] = useState<ResourceDetail>(empty)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [attempt, setAttempt] = useState(0)
    const [currentId, setCurrentId] = useState(id)

    if (currentId !== id) {
        setCurrentId(id)
        setDetail(empty)
        setLoading(true)
    }

    useEffect(() => {
        let active = true
        Promise.all([
            libraryService.getResources(),
            libraryService.getArticleResources(),
            libraryService.getSimulationResources(),
            libraryService.getSimulations(),
        ])
            .then(([resources, articleResources, simulationResources, simulations]) => {
                if (!active) return
                const resource = resources.find(item => item.id === id && isPublished(item)) ?? null
                const simulationIds = simulationResources.filter(link => link.resourceId === id).map(link => link.simulationId)
                setDetail({
                    resource,
                    articles: articleResources.filter(link => link.resourceId === id).map(link => link.article),
                    simulations: simulations.filter(simulation => simulationIds.includes(simulation.id) && simulation.url),
                })
                setError('')
            })
            .catch((err: unknown) => {
                if (active) setError(err instanceof Error ? err.message : 'No se pudo cargar el recurso.')
            })
            .finally(() => {
                if (active) setLoading(false)
            })
        return () => {
            active = false
        }
    }, [id, attempt])

    const reload = useCallback(() => {
        setLoading(true)
        setError('')
        setAttempt(value => value + 1)
    }, [])

    return { ...detail, loading, error, reload }
}
