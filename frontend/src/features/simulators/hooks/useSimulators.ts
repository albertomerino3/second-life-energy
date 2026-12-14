import { useCallback, useEffect, useState } from 'react'
import { simulatorService } from '../services/simulatorService'
import type { Simulator } from '../types/simulator'

export function useSimulators() {
    const [simulators, setSimulators] = useState<Simulator[]>([])
    const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
    const [attempt, setAttempt] = useState(0)

    useEffect(() => {
        let active = true
        simulatorService.getAll()
            .then(data => {
                if (!active) return
                setSimulators(data)
                setStatus('ready')
            })
            .catch(() => { if (active) setStatus('error') })
        return () => { active = false }
    }, [attempt])

    const reload = useCallback(() => {
        setStatus('loading')
        setAttempt(value => value + 1)
    }, [])

    return { simulators, status, reload }
}
