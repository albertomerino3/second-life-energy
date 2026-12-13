import { NavLink } from 'react-router-dom'
import { ROLE_LABELS } from '../../services/session'
import type { Session } from '../../services/session'
import { initials } from './navigation'

interface UserBadgeProps {
    session: Session
    compact?: boolean
}

export default function UserBadge({ session, compact = false }: UserBadgeProps) {
    const name = session.name ?? session.username
    const role = session.role ? ROLE_LABELS[session.role] : ''
    return (
        <NavLink
            to="/gestion"
            aria-label={`${name}${role ? `, ${role}` : ''}: ir a tu área restringida`}
            className={({ isActive }) => `flex min-h-11 items-center gap-2 border-b-2 ${isActive ? 'border-action-primary' : 'border-transparent'} hover:border-border-strong`}
        >
            <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-full bg-action-primary text-body-sm font-semibold text-text-inverse">
                {initials(name)}
            </span>
            {!compact && (
                <span className="flex flex-col">
                    <span className="max-w-40 truncate text-body-sm font-semibold text-text-primary">{name}</span>
                    {role && <span className="text-caption text-text-link">{role}</span>}
                </span>
            )}
        </NavLink>
    )
}
