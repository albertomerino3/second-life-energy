import { useCallback, useEffect, useState } from 'react'
import { resourceService } from '../services/resourceService'
import type { Resource, ResourcePayload } from '../types/resource'

export function useResources() {
    const [resources, setResources] = useState<Resource[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const load = useCallback(() => resourceService.getAll()
        .then(data => {
            setResources(data)
            setError('')
        })
        .catch(() => setError('No se pudieron cargar los recursos.'))
        .finally(() => setLoading(false)), [])

    useEffect(() => { void load() }, [load])

    const reload = useCallback(() => {
        setLoading(true)
        setError('')
        return load()
    }, [load])

    async function saveResource(id: number | null, payload: ResourcePayload) {
        if (id === null) await resourceService.create(payload)
        else await resourceService.update(id, payload)
        await load()
    }

    async function deleteResource(id: number) {
        await resourceService.remove(id)
        await load()
    }

    return { resources, loading, error, reload, saveResource, deleteResource }
}
