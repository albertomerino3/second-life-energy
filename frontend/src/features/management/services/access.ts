import { ROLE_LABELS } from '../../../services/session'
import type { SessionRole } from '../../../services/session'

export interface ManagementSection {
    path: string
    label: string
    roles: SessionRole[]
    subtitle: (name: string, role: SessionRole) => string
}

export const MANAGEMENT_SECTIONS: ManagementSection[] = [
    {
        path: '/gestion/recursos',
        label: 'Mis recursos',
        roles: ['teacher', 'admin'],
        subtitle: (name, role) => role === 'admin'
            ? `Sesión de ${name}. Administración ve y gestiona los recursos de todas las personas.`
            : `Sesión de ${name}. Solo ves y gestionas los recursos de tu autoría.`,
    },
    {
        path: '/gestion/revision-kits',
        label: 'Revisión de kits',
        roles: ['teacher', 'admin', 'student'],
        subtitle: (name, role) => role === 'student'
            ? `Sesión de ${name}. Consultas el estado de tus propuestas de kits; no puedes aprobar ni publicar.`
            : `Sesión de ${name}, con permiso delegado de revisión. El alumnado colaborador crea borradores y los envía a revisión; no puede publicar.`,
    },
    {
        path: '/gestion/usuarios',
        label: 'Usuarios e invitaciones',
        roles: ['admin', 'teacher'],
        subtitle: (name, role) => role === 'admin'
            ? 'Sesión de Administración. La lista de personas usuarias y la gestión global solo son visibles para Administración.'
            : `Sesión de ${name}. Puedes invitar a Alumnado colaborador y consultar tus invitaciones; la lista de personas usuarias es solo para Administración.`,
    },
    {
        path: '/gestion/global',
        label: 'Gestión global',
        roles: ['admin'],
        subtitle: () => 'Sesión de Administración. Puedes editar, retirar o restaurar cualquier contenido; la autoría original se mantiene siempre.',
    },
]

export const HOME_BY_ROLE: Record<SessionRole, string> = {
    admin: '/gestion/usuarios',
    teacher: '/gestion/recursos',
    student: '/gestion/revision-kits',
}

export const PEOPLE_ROLE_LABELS: Record<string, string> = {
    admin: 'Administración',
    teacher: 'Profesorado',
    student: 'Alumnado colaborador',
    guest: 'Visitante',
}

export function findSection(pathname: string) {
    return MANAGEMENT_SECTIONS.find(section => pathname === section.path || pathname.startsWith(`${section.path}/`))
}

export function canAccess(section: ManagementSection, role?: SessionRole) {
    return !!role && section.roles.includes(role)
}

export function rolesText(roles: SessionRole[]) {
    const labels = roles.map(role => ROLE_LABELS[role])
    return labels.length > 1 ? `${labels.slice(0, -1).join(', ')} y ${labels[labels.length - 1]}` : labels[0]
}

export function formatDate(value?: string | null, withTime = false) {
    if (!value) return ''
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return ''
    return withTime
        ? date.toLocaleString('es-ES', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
        : date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })
}
