import { apiFetch } from '../../../services/api'
import type { AuditLog } from '../types/auditLog'

export const auditLogService = {
    getAll: () => apiFetch<AuditLog[]>('/audit-logs', { method: 'GET' }),

    getById: (id: number) => apiFetch<AuditLog>(`/audit-logs/${id}`, { method: 'GET' }),
}
