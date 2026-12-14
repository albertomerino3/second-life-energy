import Button from '../../../components/ui/Button'
import type { AuditLog } from '../types/auditLog'
import AuditActionBadge from './AuditActionBadge'
import { entityLabel, formatDateTime, userLabel } from './auditLabels'

export default function AuditLogTable({ items, onSelect }: {
    items: AuditLog[]; onSelect: (log: AuditLog) => void
}) {
    return <div role="region" aria-label="Registros de auditoría (desplazable)" tabIndex={0}
        className="overflow-x-auto rounded-lg border border-border-default bg-surface-default">
        <table className="w-full min-w-[40rem] text-left text-body-sm text-text-primary">
            <caption className="sr-only">Registro de auditoría</caption>
            <thead className="border-b border-border-default bg-surface-muted">
                <tr>
                    <th scope="col" className="px-4 py-3 font-semibold lg:pl-6">Fecha</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Persona</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Acción</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Entidad</th>
                    <th scope="col" className="px-4 py-3 lg:pr-6"><span className="sr-only">Detalle</span></th>
                </tr>
            </thead>
            <tbody>
                {items.map(log => <tr key={log.id} className="border-t border-border-default first:border-t-0">
                    <td className="whitespace-nowrap px-4 py-2 lg:pl-6">{formatDateTime(log.createdAt)}</td>
                    <td className="px-4 py-2 [overflow-wrap:anywhere]">{userLabel(log)}</td>
                    <td className="px-4 py-2"><AuditActionBadge action={log.action} /></td>
                    <td className="px-4 py-2">{entityLabel(log.entity)} #{log.entityId}</td>
                    <td className="px-4 py-2 text-right lg:pr-6">
                        <Button variant="tertiary" aria-label={`Ver el detalle del registro ${log.id}`} onClick={() => onSelect(log)}>Ver detalle</Button>
                    </td>
                </tr>)}
            </tbody>
        </table>
    </div>
}
