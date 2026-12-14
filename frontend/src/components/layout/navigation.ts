export const NAV_LINKS = [
    { to: '/', label: 'Inicio' },
    { to: '/catalogo', label: 'Catálogo' },
    { to: '/biblioteca', label: 'Biblioteca' },
    { to: '/simuladores', label: 'Simuladores' },
    { to: '/foro', label: 'Foro' },
    { to: '/contacto', label: 'Contacto' },
] as const

export const REQUEST_LINK = { to: '/mi-solicitud', label: 'Mi solicitud' } as const

export function currentSectionLabel(pathname: string) {
    if (pathname.startsWith('/gestion')) return 'Área restringida'
    if (pathname.startsWith(REQUEST_LINK.to)) return REQUEST_LINK.label
    if (pathname.startsWith('/acceso')) return 'Acceso'
    const match = NAV_LINKS.filter(link => link.to !== '/').find(link => pathname.startsWith(link.to))
    return match?.label ?? (pathname === '/' ? 'Inicio' : '')
}

export function initials(name: string) {
    return name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part.charAt(0).toUpperCase()).join('')
}
