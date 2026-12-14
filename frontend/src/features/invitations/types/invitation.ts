export interface Invitation {
    id: number
    invitedById: number
    roleId: number
    role: string
    email: string
    expiresAt: string
    usedAt: string | null
    createdAt?: string
    invitedBy?: { id: number; name: string; email: string }
}

export interface InvitationResponse extends Omit<Invitation, 'role'> {
    role?: { id: number; name: string }
}

export interface CreatedInvitation extends Omit<InvitationResponse, 'role'> {
    code: string
}

export interface InvitationPayload {
    roleId?: number
    email: string
}
