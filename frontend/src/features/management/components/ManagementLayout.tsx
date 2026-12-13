import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useLayout } from '../../../components/layout/layoutContext'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import { buttonClasses } from '../../../components/ui/buttonClasses'
import { useSession } from '../../../hooks/useSession'
import { ROLE_LABELS, clearSession } from '../../../services/session'
import { HOME_BY_ROLE, MANAGEMENT_SECTIONS, canAccess, findSection, rolesText } from '../services/access'
import Notice from './Notice'

interface PageHeaderProps {
    title: string
    subtitle: string
    role?: string
}

function PageHeader({ title, subtitle, role }: PageHeaderProps) {
    return (
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
            <div className="flex min-w-0 flex-1 flex-col gap-4">
                <p className="text-overline font-bold tracking-[2px] uppercase text-text-brand">Área restringida</p>
                <h1 className="text-[26px]/[34px] font-bold text-text-heading lg:text-h2">{title}</h1>
                <p className="text-body text-text-secondary">{subtitle}</p>
            </div>
            {role && <Badge variant="rol" className="self-start lg:self-center">{role}</Badge>}
        </div>
    )
}

const container = 'mx-auto flex max-w-[1280px] flex-col gap-6 px-4 pt-8 pb-12 lg:gap-8 lg:px-16 lg:pt-12 lg:pb-16'

const simulationNotice = 'Área restringida en modo Simulación. Los permisos se verifican en el servidor; aquí solo se representan los estados visuales por rol. No se envían datos ni correos.'

function navClasses(isActive: boolean, locked: boolean) {
    const base = 'flex min-h-11 items-center gap-2 rounded-md px-3 text-body focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-state-focus lg:w-full'
    if (isActive) return `${base} border-b-3 border-action-primary bg-surface-primary font-semibold text-text-brand lg:border-b-0 lg:border-l-4`
    return `${base} hover:bg-surface-muted ${locked ? 'text-state-disabled-text' : 'text-text-primary'}`
}

export default function ManagementLayout() {
    const context = useLayout()
    const session = useSession()
    const { pathname } = useLocation()

    if (!session) {
        return (
            <div className={container}>
                <PageHeader title="Área restringida" subtitle="Gestión de recursos, revisión de kits y administración para personas invitadas." />
                <Notice tone="warning">{simulationNotice}</Notice>
                <section aria-labelledby="gestion-sin-sesion" className="flex flex-col items-start gap-4 rounded-lg border border-border-default bg-surface-default p-6">
                    <h2 id="gestion-sin-sesion" className="text-subtitle font-semibold text-text-heading lg:text-h3">🔒 Necesitas iniciar sesión</h2>
                    <p className="text-body text-text-primary">
                        Esta área solo está disponible para cuentas invitadas: Docente, Alumnado colaborador o Administración. No hay registro público.
                    </p>
                    <Button onClick={context.openLogin} className="w-full sm:w-auto">Iniciar sesión</Button>
                </section>
            </div>
        )
    }

    const role = session.role
    const name = session.name ?? session.username
    const section = findSection(pathname)
    const locked = section && !canAccess(section, role)
    const title = section?.label ?? 'Área restringida'
    const subtitle = section && role ? section.subtitle(name, role) : `Sesión simulada: ${name}.`
    const home = role ? MANAGEMENT_SECTIONS.find(item => item.path === HOME_BY_ROLE[role]) : undefined

    return (
        <div className={container}>
            <PageHeader title={title} subtitle={subtitle} role={role ? ROLE_LABELS[role] : undefined} />
            <Notice tone="warning">{simulationNotice}</Notice>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-8">
                <nav aria-label="Secciones del área restringida" className="flex flex-col gap-2 lg:w-[264px] lg:shrink-0">
                    <ul className="flex flex-wrap gap-1 lg:flex-col">
                        {MANAGEMENT_SECTIONS.map(item => {
                            const itemLocked = !canAccess(item, role)
                            return (
                                <li key={item.path}>
                                    <NavLink
                                        to={item.path}
                                        aria-label={itemLocked ? `${item.label} (bloqueado para tu rol)` : undefined}
                                        className={({ isActive }) => navClasses(isActive, itemLocked)}
                                    >
                                        {itemLocked && <span aria-hidden>🔒</span>}
                                        {item.label}
                                    </NavLink>
                                </li>
                            )
                        })}
                    </ul>
                    <div className="border-t border-border-default pt-2">
                        <Button variant="tertiary" onClick={clearSession} className="px-3">Cerrar sesión</Button>
                    </div>
                </nav>
                <div className="flex min-w-0 flex-1 flex-col gap-6">
                    {locked ? (
                        <section aria-labelledby="gestion-bloqueada" className="flex flex-col items-start gap-4 rounded-lg border border-border-default bg-surface-default p-6">
                            <h2 id="gestion-bloqueada" className="text-subtitle font-semibold text-text-heading lg:text-h3">🔒 Sección bloqueada para tu rol</h2>
                            <p className="text-body text-text-primary">
                                «{section.label}» solo está disponible para {rolesText(section.roles)}.
                                {role ? ` Has iniciado sesión con el rol ${ROLE_LABELS[role]}.` : ' Tu cuenta no tiene un rol asignado.'}
                            </p>
                            {home && <Link to={home.path} className={buttonClasses('secondary', 'w-full sm:w-auto')}>Ir a {home.label}</Link>}
                        </section>
                    ) : (
                        <Outlet context={context} />
                    )}
                </div>
            </div>
        </div>
    )
}
