import type { Resource, ResourceDifficulty, ResourcePayload, ResourceStatus, ResourceType } from '../../resources/types/resource'

export interface ResourceItem extends Resource {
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

const DRAFT_FALLBACK = {
    description: 'Borrador pendiente de completar.',
    topic: 'Sin categoría',
    type: 'link' as ResourceType,
    difficulty: 'beginner' as ResourceDifficulty,
    url: 'https://',
}

export function emptyForm(): ResourceForm {
    return { title: '', type: '', description: '', url: 'https://', topic: '', difficulty: '', kitId: '' }
}

export function toForm(resource: ResourceItem, kitId?: number): ResourceForm {
    return {
        title: resource.title,
        type: resource.type,
        description: resource.description === DRAFT_FALLBACK.description ? '' : resource.description,
        url: resource.url,
        topic: resource.topic === DRAFT_FALLBACK.topic ? '' : resource.topic,
        difficulty: resource.difficulty,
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
    if (!form.url.trim().toLowerCase().startsWith('https://')) errors.url = 'Error al publicar: el enlace debe empezar por https://'
    else if (!isHttpsUrl(form.url)) errors.url = 'Error al publicar: escribe un enlace HTTPS válido.'
    return errors
}

export function toPayload(form: ResourceForm, status: ResourceStatus): ResourcePayload {
    return {
        title: form.title.trim(),
        description: form.description.trim() || DRAFT_FALLBACK.description,
        type: form.type || DRAFT_FALLBACK.type,
        topic: form.topic.trim() || DRAFT_FALLBACK.topic,
        difficulty: form.difficulty || DRAFT_FALLBACK.difficulty,
        url: form.url.trim() || DRAFT_FALLBACK.url,
        status,
    }
}
