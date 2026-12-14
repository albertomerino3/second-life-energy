export interface AuditLog {
    id: number
    userId: number | null
    entity: string
    entityId: number
    action: string
    previousValues: Record<string, unknown> | null
    newValues: Record<string, unknown> | null
    createdAt: string
    user?: { id: number; name: string; email: string } | null
}

export interface AuditLogFilters {
    entity: string
    action: string
    userId: string
    from: string
    to: string
}

export const EMPTY_FILTERS: AuditLogFilters = { entity: '', action: '', userId: '', from: '', to: '' }
