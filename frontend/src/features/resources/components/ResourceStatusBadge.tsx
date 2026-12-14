import Badge from '../../../components/ui/Badge'
import type { ResourceStatus } from '../types/resource'
import { RESOURCE_STATUS_LABELS } from './resourceLabels'

export default function ResourceStatusBadge({ status }: { status: ResourceStatus }) {
    return <Badge variant={status === 'published' ? 'disponible' : 'borrador'}>{RESOURCE_STATUS_LABELS[status] ?? status}</Badge>
}
