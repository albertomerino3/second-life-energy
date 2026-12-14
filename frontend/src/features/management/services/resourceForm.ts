import type { Resource, ResourceDifficulty, ResourcePayload, ResourceStatus, ResourceType } from '../../resources/types/resource'

export interface ResourceItem extends Omit<Resource, 'description' | 'type' | 'topic' | 'difficulty' | 'url'> {
    description: string | null
    type: ResourceType | null
    topic: string | null
    difficulty: ResourceDifficulty | null
    url: string | null
    author?: { id: number; name: string }
}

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

export interface ResourceForm {
    title: string
    type: ResourceType | ''
    description: string
    url: string
    topic: string
    difficulty: ResourceDifficulty | ''
    kitId: string
}

export type ResourceErrors = Partial<Record<keyof ResourceForm, string>>

const URL_PREFIX = 'https://'

export function emptyForm(): ResourceForm {
    return { title: '', type: '', description: '', url: URL_PREFIX, topic: '', difficulty: '', kitId: '' }
}

export function toForm(resource: ResourceItem, kitId?: number): ResourceForm {
    return {
        title: resource.title,
        type: resource.type ?? '',
        description: resource.description ?? '',
        url: resource.url ?? URL_PREFIX,
        topic: resource.topic ?? '',
        difficulty: resource.difficulty ?? '',
        kitId: kitId ? String(kitId) : '',
    }
}

function isHttpsUrl(value: string) {
    try {
        const url = new URL(value.trim())
        return url.protocol === 'https:' && url.hostname.includes('.')
    } catch {
        return false
    }
}

export function validateResource(form: ResourceForm, publish: boolean): ResourceErrors {
    const errors: ResourceErrors = {}
    if (!form.title.trim()) {
        errors.title = publish
            ? 'Error al publicar: escribe un título.'
            : 'Error al guardar: el borrador necesita al menos un título.'
    }
    if (!publish) return errors
    if (!form.type) errors.type = 'Error al publicar: elige el tipo de recurso.'
    if (!form.description.trim()) errors.description = 'Error al publicar: escribe una descripción.'
    if (!form.topic.trim()) errors.topic = 'Error al publicar: indica la categoría.'
    if (!form.difficulty) errors.difficulty = 'Error al publicar: elige la dificultad.'
    if (!form.url.trim().toLowerCase().startsWith(URL_PREFIX)) errors.url = 'Error al publicar: el enlace debe empezar por https://'
    else if (!isHttpsUrl(form.url)) errors.url = 'Error al publicar: escribe un enlace HTTPS válido.'
    return errors
}

export function toPayload(form: ResourceForm, status: ResourceStatus): ResourcePayload {
    const url = form.url.trim()
    return {
        title: form.title.trim(),
        description: form.description.trim() || null,
        type: form.type || null,
        topic: form.topic.trim() || null,
        difficulty: form.difficulty || null,
        url: url && url !== URL_PREFIX ? url : null,
        status,
    }
}
