import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import type { Session } from '../../services/session'
import Brand from './Brand'
import MobileMenu from './MobileMenu'
import UserBadge from './UserBadge'
import { NAV_LINKS, REQUEST_LINK, currentSectionLabel } from './navigation'
import iconoUsuario from '../../assets/icono-usuario.svg'

interface HeaderProps {
    session: Session | null
    requestCount: number
    onLogin: () => void
    onLogout: () => void
}

const linkClasses = ({ isActive }: { isActive: boolean }) =>
    `flex min-h-11 items-center border-b-2 text-body whitespace-nowrap ${isActive ? 'border-action-primary font-semibold text-text-brand' : 'border-transparent text-text-primary hover:border-border-strong hover:text-text-link'}`

export default function Header({ session, requestCount, onLogin, onLogout }: HeaderProps) {
    const [menuOpen, setMenuOpen] = useState(false)
    const { pathname } = useLocation()
    const requestLabel = requestCount > 0 ? `${REQUEST_LINK.label} (${requestCount})` : REQUEST_LINK.label

    return (
        <header className="sticky top-0 z-30 border-b border-border-default bg-surface-default">
            <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-surface-default focus:px-4 focus:py-2 focus:text-text-link">
                Saltar al contenido
            </a>
            <div className="mx-auto flex h-[60px] max-w-[1280px] items-center justify-between gap-6 px-4 xl:h-20 xl:px-16">
                <div className="xl:hidden"><Brand size="sm" section={currentSectionLabel(pathname)} /></div>
                <div className="hidden xl:block"><Brand /></div>

                <nav aria-label="Principal" className="hidden items-center gap-6 xl:flex">
                    <ul className="flex items-center gap-6">
                        {NAV_LINKS.map(link => (
                            <li key={link.to}><NavLink to={link.to} end={link.to === '/'} className={linkClasses}>{link.label}</NavLink></li>
                        ))}
                    </ul>
                    <NavLink to={REQUEST_LINK.to} className={linkClasses}>{requestLabel}</NavLink>
                    {session
                        ? <UserBadge session={session} />
                        : <button type="button" onClick={onLogin} className="flex h-11 items-center rounded-md border border-action-secondary bg-surface-default px-4 text-label font-semibold whitespace-nowrap text-text-link hover:bg-action-ghost-active">Iniciar sesión</button>}
                </nav>

                <div className="flex items-center gap-2 xl:hidden">
                    {session
                        ? <UserBadge session={session} compact />
                        : <button type="button" onClick={onLogin} aria-label="Iniciar sesión" className="flex size-11 items-center justify-center rounded-md hover:bg-surface-muted">
                            <img src={iconoUsuario} alt="" width={44} height={44} className="size-11" />
                        </button>}
                    <button type="button" onClick={() => setMenuOpen(true)} aria-label="Abrir menú" aria-expanded={menuOpen} aria-haspopup="dialog"
                        className="flex size-11 flex-col items-center justify-center gap-1 rounded-md border border-border-default hover:bg-surface-muted">
                        <span className="h-0.5 w-5 bg-bg-inverse" />
                        <span className="h-0.5 w-5 bg-bg-inverse" />
                        <span className="h-0.5 w-5 bg-bg-inverse" />
                    </button>
                </div>
            </div>
            <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} session={session} requestLabel={requestLabel} onLogin={onLogin} onLogout={onLogout} />
        </header>
    )
}
