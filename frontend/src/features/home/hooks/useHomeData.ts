import { useCallback, useEffect, useState } from 'react'
import { homeService } from '../services/homeService'
import type { HomeData } from '../types/home'

export function useHomeData() {
    const [data, setData] = useState<HomeData | null>(null)
    const [status, setStatus] = useState<'loading' | 'error' | 'ready'>('loading')

    const load = useCallback(() => homeService.getData()
        .then(result => {
            setData(result)
            setStatus('ready')
        })
        .catch(() => setStatus('error')), [])

    useEffect(() => { void load() }, [load])

    const reload = useCallback(() => {
        setStatus('loading')
        void load()
    }, [load])

    return { data, status, reload }
}
