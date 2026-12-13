import { useEffect, useRef } from 'react'
import { NavLink } from 'react-router-dom'
import type { Session } from '../../services/session'
import Brand from './Brand'
import { NAV_LINKS, REQUEST_LINK } from './navigation'
import iconoFlecha from '../../assets/icono-flecha-derecha.svg'

interface MobileMenuProps {
    open: boolean
    onClose: () => void
    session: Session | null
    requestLabel: string
    onLogin: () => void
    onLogout: () => void
}

const rowClasses = 'flex h-[52px] w-full items-center justify-between rounded-md px-3 text-left'
const arrow = <img src={iconoFlecha} alt="" width={24} height={24} className="size-6" />

export default function MobileMenu({ open, onClose, session, requestLabel, onLogin, onLogout }: MobileMenuProps) {
    const ref = useRef<HTMLDialogElement>(null)

    useEffect(() => {
        const dialog = ref.current
        if (!dialog) return
        if (open && !dialog.open) dialog.showModal()
        if (!open && dialog.open) dialog.close()
    }, [open])

    const navClasses = ({ isActive }: { isActive: boolean }) => `${rowClasses} ${isActive
        ? 'border-l-4 border-action-primary bg-surface-primary text-label font-semibold text-text-brand'
        : 'text-body text-text-primary hover:bg-surface-muted'}`
    const secondaryClasses = ({ isActive }: { isActive: boolean }) => isActive ? navClasses({ isActive }) : `${rowClasses} text-body text-text-link hover:bg-surface-muted`

    return (
        <dialog ref={ref} aria-label="Menú" onCancel={event => { event.preventDefault(); onClose() }}
            className="m-0 h-dvh max-h-none w-full max-w-none bg-surface-default px-4 pt-4 pb-6 text-text-primary backdrop:bg-black/50 xl:hidden">
            {open && <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between pb-3">
                    <Brand size="sm" />
                    <button type="button" onClick={onClose} aria-label="Cerrar menú" className="flex size-11 items-center justify-center rounded-md text-subtitle font-semibold hover:bg-surface-muted">✕</button>
                </div>
                <nav aria-label="Principal" className="flex flex-col gap-1">
                    {NAV_LINKS.map(link => (
                        <NavLink key={link.to} to={link.to} end={link.to === '/'} onClick={onClose} className={navClasses}>{link.label}{arrow}</NavLink>
                    ))}
                    <hr className="my-1 border-border-default" />
                    <NavLink to={REQUEST_LINK.to} onClick={onClose} className={secondaryClasses}>{requestLabel}{arrow}</NavLink>
                    {session
                        ? <>
                            <NavLink to="/gestion" onClick={onClose} className={secondaryClasses}>Mi área{arrow}</NavLink>
                            <button type="button" onClick={() => { onClose(); onLogout() }} className={`${rowClasses} text-body text-text-link hover:bg-surface-muted`}>Cerrar sesión{arrow}</button>
                        </>
                        : <button type="button" onClick={() => { onClose(); onLogin() }} className={`${rowClasses} text-body text-text-link hover:bg-surface-muted`}>Iniciar sesión{arrow}</button>}
                </nav>
            </div>}
        </dialog>
    )
}
