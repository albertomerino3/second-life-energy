import Badge from '../../../components/ui/Badge'
import type { BadgeVariant } from '../../../components/ui/Badge'
import { actionLabel } from './auditLabels'

const VARIANTS: Record<string, BadgeVariant> = {
    create: 'disponible',
    update: 'simulacion',
    delete: 'agotado',
}

export default function AuditActionBadge({ action }: { action: string }) {
    return <Badge variant={VARIANTS[action.toLowerCase()] ?? 'tipo'}>{actionLabel(action)}</Badge>
}
