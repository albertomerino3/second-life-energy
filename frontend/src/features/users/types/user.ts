export interface User {
    id: number
    name: string
    email: string
    isActive: boolean
    filename?: string | null
    roles?: { id: number; name: string }[]
    createdAt?: string
    updatedAt?: string
}

export interface UserPayload {
    name: string
    email: string
    isActive: boolean
    password?: string
    image?: File
}
