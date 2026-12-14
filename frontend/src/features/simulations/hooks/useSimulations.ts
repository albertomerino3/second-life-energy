import { useCallback, useEffect, useState } from 'react'
import { simulationService } from '../services/simulationService'
import type { Simulation, SimulationPayload } from '../types/simulation'

export function useSimulations() {
    const [simulations, setSimulations] = useState<Simulation[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const load = useCallback(() => simulationService.getAll()
        .then(data => {
            setSimulations(data)
            setError('')
        })
        .catch(() => setError('No se pudieron cargar las simulaciones.'))
        .finally(() => setLoading(false)), [])

    useEffect(() => { void load() }, [load])

    const reload = useCallback(() => {
        setLoading(true)
        setError('')
        return load()
    }, [load])

    async function saveSimulation(id: number | null, payload: SimulationPayload) {
        if (id === null) await simulationService.create(payload)
        else await simulationService.update(id, payload)
        await load()
    }

    async function deleteSimulation(id: number) {
        await simulationService.remove(id)
        await load()
    }

    return { simulations, loading, error, reload, saveSimulation, deleteSimulation }
}
