import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import ArticlesPage from '../../articles/pages/ArticlesPage'
import ArticleCategoriesPage from '../../articleCategory/pages/ArticleCategoriesPage'
import ResourcesPage from '../../resources/pages/ResourcesPage'
import SimulationsPage from '../../simulations/pages/SimulationsPage'
import UsersPage from '../../users/pages/UsersPage'
import InvitationsPage from '../../invitations/pages/InvitationsPage'
import RolesPage from '../../roles/pages/RolesPage'
import AuditLogsPage from '../../audit-logs/pages/AuditLogsPage'

const BASE = '/gestion/global'

const TABS = [
    { path: 'articulos', label: 'Artículos', element: <ArticlesPage /> },
    { path: 'categorias', label: 'Categorías', element: <ArticleCategoriesPage /> },
    { path: 'recursos', label: 'Recursos', element: <ResourcesPage /> },
    { path: 'simulaciones', label: 'Simulaciones', element: <SimulationsPage /> },
    { path: 'usuarios', label: 'Usuarios', element: <UsersPage /> },
    { path: 'invitaciones', label: 'Invitaciones', element: <InvitationsPage /> },
    { path: 'roles', label: 'Roles', element: <RolesPage /> },
    { path: 'auditoria', label: 'Auditoría', element: <AuditLogsPage /> },
]

function tabClasses({ isActive }: { isActive: boolean }) {
    const base = 'flex min-h-11 shrink-0 items-center rounded-t-md px-3 text-body whitespace-nowrap focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-state-focus'
    return isActive
        ? `${base} border-b-3 border-action-primary bg-surface-primary font-semibold text-text-brand`
        : `${base} border-b-3 border-transparent text-text-primary hover:bg-surface-muted`
}

export default function GlobalManagementPage() {
    return (
        <div className="flex flex-col gap-6">
            <nav aria-label="Contenidos de la gestión global">
                <ul className="flex gap-1 overflow-x-auto border-b border-border-default">
                    {TABS.map(tab => (
                        <li key={tab.path} className="flex">
                            <NavLink to={`${BASE}/${tab.path}`} className={tabClasses}>{tab.label}</NavLink>
                        </li>
                    ))}
                </ul>
            </nav>
            <div className="min-w-0">
                <Routes>
                    <Route index element={<Navigate to={`${BASE}/articulos`} replace />} />
                    {TABS.map(tab => <Route key={tab.path} path={tab.path} element={tab.element} />)}
                    <Route path="*" element={<Navigate to={`${BASE}/articulos`} replace />} />
                </Routes>
            </div>
        </div>
    )
}
