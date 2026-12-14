export interface AuthCredentials {
    email: string
    password: string
}

export interface AuthResponse {
    token: string
    expiresIn: number
}

export interface AuthProfile {
    id: number
    name: string
    email: string
    roles: string[]
}

export interface InvitationDetails {
    email: string
    role: string | null
    expiresAt: string
}

export interface AcceptInvitationPayload {
    code: string
    name: string
    password: string
}
