import { useCallback, useEffect, useState } from 'react'
import { auditLogService } from '../services/auditLogService'
import type { AuditLog, AuditLogFilters } from '../types/auditLog'

export const PAGE_SIZE = 20

function newestFirst(a: AuditLog, b: AuditLog) {
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime() || b.id - a.id
}

export function filterAuditLogs(logs: AuditLog[], filters: AuditLogFilters) {
    const from = filters.from ? new Date(`${filters.from}T00:00:00`).getTime() : null
    const to = filters.to ? new Date(`${filters.to}T23:59:59.999`).getTime() : null
    return logs.filter(log => {
        const time = new Date(log.createdAt).getTime()
        const user = filters.userId === 'system' ? log.userId === null : !filters.userId || log.userId === Number(filters.userId)
        return user
            && (!filters.entity || log.entity === filters.entity)
            && (!filters.action || log.action === filters.action)
            && (from === null || time >= from)
            && (to === null || time <= to)
    })
}

export function useAuditLogs() {
    const [logs, setLogs] = useState<AuditLog[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const load = useCallback(() => auditLogService.getAll()
        .then(data => {
            setLogs([...data].sort(newestFirst))
            setError('')
        })
        .catch(() => setError('No se pudo cargar el registro de auditoría.'))
        .finally(() => setLoading(false)), [])

    useEffect(() => { void load() }, [load])

    const reload = useCallback(() => {
        setLoading(true)
        setError('')
        return load()
    }, [load])

    return { logs, loading, error, reload }
}
