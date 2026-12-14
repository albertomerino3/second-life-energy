export const RESOURCE_TYPES = ['pdf', 'video', 'exercise', 'quiz', 'link'] as const
export const RESOURCE_DIFFICULTIES = ['beginner', 'intermediate', 'advanced'] as const
export const RESOURCE_STATUSES = ['draft', 'published'] as const

export type ResourceType = typeof RESOURCE_TYPES[number]
export type ResourceDifficulty = typeof RESOURCE_DIFFICULTIES[number]
export type ResourceStatus = typeof RESOURCE_STATUSES[number]

export interface Resource {
    id: number
    authorId: number
    title: string
    description: string
    type: ResourceType
    topic: string
    difficulty: ResourceDifficulty
    url: string
    status: ResourceStatus
    publishedAt: string | null
    createdAt?: string
}

export interface ResourcePayload {
    title: string
    description?: string | null
    type?: ResourceType | null
    topic?: string | null
    difficulty?: ResourceDifficulty | null
    url?: string | null
    status: ResourceStatus
}
