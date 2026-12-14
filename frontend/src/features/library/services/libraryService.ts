import { apiFetch } from '../../../services/api'
import type { ResourceDifficulty, ResourceType } from '../../resources/types/resource'
import type { ArticleResourceLink, LibraryResource, LibrarySimulation, LibraryTag, ResourceTagLink, SimulationResourceLink, SortOrder } from '../types/library'
import fotoRecurso from '../../../assets/foto-recurso.png'
import fotoRecursoMaterial from '../../../assets/foto-recurso-material.png'
import fotoSimuladores from '../../../assets/foto-simuladores.png'

const get = { method: 'GET' }

export const libraryService = {
    getResources: () => apiFetch<LibraryResource[]>('/resources', get, true),

    getTags: () => apiFetch<LibraryTag[]>('/tags', get, true),

    getResourceTags: () => apiFetch<ResourceTagLink[]>('/resource-tags', get, true),

    getArticleResources: () => apiFetch<ArticleResourceLink[]>('/article-resources', get, true),

    getSimulationResources: () => apiFetch<SimulationResourceLink[]>('/simulation-resources', get, true),

    getSimulations: () => apiFetch<LibrarySimulation[]>('/simulations', get, true),
}

export const RESOURCE_TYPE_LABELS: Record<ResourceType, string> = {
    pdf: 'PDF',
    video: 'Vídeo',
    exercise: 'Ejercicio',
    quiz: 'Cuestionario',
    link: 'Enlace externo',
}

export const RESOURCE_TYPE_FILTER_LABELS: Record<ResourceType, string> = {
    pdf: 'PDF de demostración',
    video: 'Vídeo',
    exercise: 'Ejercicio',
    quiz: 'Cuestionario',
    link: 'Enlace externo HTTPS',
}

export const DIFFICULTY_LABELS: Record<ResourceDifficulty, string> = {
    beginner: 'Básico',
    intermediate: 'Intermedio',
    advanced: 'Avanzado',
}

export const SORT_OPTIONS: { value: SortOrder; label: string }[] = [
    { value: 'recientes', label: 'Más recientes' },
    { value: 'antiguos', label: 'Menos recientes' },
    { value: 'az', label: 'Nombre A-Z' },
    { value: 'za', label: 'Nombre Z-A' },
]

const photos: Record<ResourceType, string> = {
    pdf: fotoRecursoMaterial,
    video: fotoRecursoMaterial,
    exercise: fotoRecurso,
    quiz: fotoRecursoMaterial,
    link: fotoSimuladores,
}

export function resourcePhoto(type: ResourceType) {
    return photos[type]
}

export function isPublished(resource: LibraryResource) {
    return resource.status === 'published'
}

export function publishedTime(resource: LibraryResource) {
    return new Date(resource.publishedAt ?? resource.createdAt ?? 0).getTime()
}

export function formatDate(value: string | null | undefined) {
    if (!value) return 'Sin fecha'
    return new Date(value).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export function urlHost(url: string) {
    try {
        return new URL(url).hostname.replace(/^www\./, '')
    } catch {
        return url
    }
}

export function platformLabel(platform: string) {
    return platform ? platform.charAt(0).toUpperCase() + platform.slice(1) : 'el simulador'
}

export function normalizeText(text: string) {
    return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
}
