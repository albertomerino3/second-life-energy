import { useId, useMemo, useState } from 'react'
import Button from '../../../components/ui/Button'
import ListState from '../../../components/ui/ListState'
import AuditLogDetail from '../components/AuditLogDetail'
import AuditLogFilterBar from '../components/AuditLogFilterBar'
import AuditLogTable from '../components/AuditLogTable'
import { PAGE_SIZE, filterAuditLogs, useAuditLogs } from '../hooks/useAuditLogs'
import { EMPTY_FILTERS } from '../types/auditLog'
import type { AuditLog, AuditLogFilters } from '../types/auditLog'

export default function AuditLogsPage() {
    const titleId = useId()
    const { logs, loading, error, reload } = useAuditLogs()
    const [filters, setFilters] = useState<AuditLogFilters>(EMPTY_FILTERS)
    const [page, setPage] = useState(1)
    const [selected, setSelected] = useState<AuditLog | null>(null)
    const filtered = useMemo(() => filterAuditLogs(logs, filters), [logs, filters])
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
    const currentPage = Math.min(page, totalPages)
    const items = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
    const filtering = Object.values(filters).some(Boolean)

    function applyFilters(next: AuditLogFilters) {
        setFilters(next)
        setPage(1)
    }

    return <section aria-labelledby={titleId} className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
            <h2 id={titleId} className="text-h3 font-semibold text-text-heading">Registro de auditoría</h2>
            <p className="text-body-sm text-text-secondary">Cambios registrados con fecha y persona. Solo se pueden consultar, no editar.</p>
        </div>
        {loading ? <ListState state="loading" loadingText="Cargando el registro de auditoría…" />
            : error ? <ListState state="error" title="No se pudo cargar el registro de auditoría" onAction={() => void reload()} />
                : logs.length === 0 ? <ListState state="empty" title="Todavía no hay registros"
                    message="Las acciones de creación, modificación y eliminación aparecerán aquí." />
                    : <>
                        <AuditLogFilterBar logs={logs} onApply={applyFilters} />
                        <p aria-live="polite" className="text-body-sm text-text-secondary">
                            {filtered.length === 1 ? '1 registro' : `${filtered.length} registros`}{filtering && ' con estos filtros'}
                        </p>
                        {filtered.length === 0
                            ? <ListState state="empty" title="Ningún registro coincide"
                                message="Prueba con otros filtros o pulsa «Limpiar» para ver todo el registro." />
                            : <>
                                <AuditLogTable items={items} onSelect={setSelected} />
                                {totalPages > 1 && <nav aria-label="Paginación del registro" className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
                                    <Button variant="secondary" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)} className="w-full sm:w-auto">Anterior</Button>
                                    <span aria-live="polite" className="text-body-sm text-text-secondary">Página {currentPage} de {totalPages}</span>
                                    <Button variant="secondary" disabled={currentPage >= totalPages} onClick={() => setPage(currentPage + 1)} className="w-full sm:w-auto">Siguiente</Button>
                                </nav>}
                            </>}
                    </>}
        {selected && <AuditLogDetail log={selected} onClose={() => setSelected(null)} />}
    </section>
}
