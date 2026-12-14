import Button from '../../../components/ui/Button'
import Dialog from '../../../components/ui/Dialog'
import type { AuditLog } from '../types/auditLog'
import { actionLabel, entityLabel, formatDateTime, userLabel } from './auditLabels'

interface Change { field: string; before: unknown; after: unknown }

function getChanges(log: AuditLog): Change[] {
    const before = log.previousValues ?? {}
    const after = log.newValues ?? {}
    return [...new Set([...Object.keys(before), ...Object.keys(after)])]
        .filter(field => JSON.stringify(before[field]) !== JSON.stringify(after[field]))
        .map(field => ({ field, before: before[field], after: after[field] }))
}

function formatValue(value: unknown) {
    if (value === undefined || value === null) return '—'
    return typeof value === 'string' ? value : JSON.stringify(value)
}

export default function AuditLogDetail({ log, onClose }: { log: AuditLog; onClose: () => void }) {
    const changes = getChanges(log)

    return <Dialog open size="lg" onClose={onClose}
        title={`${actionLabel(log.action)} · ${entityLabel(log.entity)} #${log.entityId}`}
        description={`${formatDateTime(log.createdAt)} · ${log.userId === null ? 'Acción del sistema' : `Por ${userLabel(log)}`}`}
        footer={<Button variant="secondary" onClick={onClose}>Cerrar</Button>}>
        {changes.length === 0
            ? <p className="text-body text-text-primary">No se registraron cambios en los campos.</p>
            : <div role="region" aria-label="Cambios registrados (desplazable)" tabIndex={0}
                className="overflow-x-auto rounded-lg border border-border-default">
                <table className="w-full min-w-[28rem] text-left text-body-sm text-text-primary">
                    <caption className="sr-only">Cambios registrados</caption>
                    <thead className="border-b border-border-default bg-surface-muted">
                        <tr>
                            <th scope="col" className="px-4 py-3 font-semibold">Campo</th>
                            <th scope="col" className="px-4 py-3 font-semibold">Antes</th>
                            <th scope="col" className="px-4 py-3 font-semibold">Después</th>
                        </tr>
                    </thead>
                    <tbody>
                        {changes.map(change => <tr key={change.field} className="border-t border-border-default first:border-t-0">
                            <th scope="row" className="px-4 py-3 font-semibold">{change.field}</th>
                            <td className="px-4 py-3 text-state-error [overflow-wrap:anywhere]">{formatValue(change.before)}</td>
                            <td className="px-4 py-3 text-state-success [overflow-wrap:anywhere]">{formatValue(change.after)}</td>
                        </tr>)}
                    </tbody>
                </table>
            </div>}
    </Dialog>
}
