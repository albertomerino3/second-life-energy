import type { AuditLog } from '../types/auditLog'

const ACTION_LABELS: Record<string, string> = {
    create: 'Creación',
    update: 'Modificación',
    delete: 'Eliminación',
    publish: 'Publicación',
    permission_change: 'Cambio de permisos',
    hide: 'Ocultación',
    restore: 'Restauración',
}

const ENTITY_LABELS: Record<string, string> = {
    Article: 'Artículo',
    ArticleCategory: 'Categoría',
    ArticleReview: 'Revisión de artículo',
    Answer: 'Respuesta',
    Invitation: 'Invitación',
    Question: 'Pregunta',
    Request: 'Solicitud',
    Resource: 'Recurso',
    Role: 'Rol',
    RolePermission: 'Permiso de rol',
    Simulation: 'Simulación',
    User: 'Usuario',
    UserRole: 'Rol de usuario',
}

export function actionLabel(action: string) {
    return ACTION_LABELS[action.toLowerCase()] ?? action
}

export function entityLabel(entity: string) {
    return ENTITY_LABELS[entity] ?? entity
}

export function userLabel(log: AuditLog) {
    if (log.userId === null) return 'Sistema'
    return log.user?.name ?? `Usuario ${log.userId}`
}

export function formatDateTime(value: string) {
    return new Date(value).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })
}
