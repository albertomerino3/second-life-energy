import type { ResourceDifficulty, ResourceStatus, ResourceType } from '../types/resource'

export const RESOURCE_TYPE_LABELS: Record<ResourceType, string> = {
    pdf: 'PDF',
    video: 'Vídeo',
    exercise: 'Ejercicio',
    quiz: 'Cuestionario',
    link: 'Enlace',
}

export const RESOURCE_DIFFICULTY_LABELS: Record<ResourceDifficulty, string> = {
    beginner: 'Básico',
    intermediate: 'Intermedio',
    advanced: 'Avanzado',
}

export const RESOURCE_STATUS_LABELS: Record<ResourceStatus, string> = {
    draft: 'Borrador',
    published: 'Publicado',
}
