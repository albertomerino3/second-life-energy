import Button from '../../../components/ui/Button'
import DeleteButton from '../../../components/ui/DeleteButton'
import type { Resource } from '../types/resource'
import { RESOURCE_DIFFICULTY_LABELS, RESOURCE_TYPE_LABELS } from './resourceLabels'
import ResourceStatusBadge from './ResourceStatusBadge'

export default function ResourceList({ resources, onEdit, onDelete }: {
    resources: Resource[]
    onEdit: (resource: Resource) => void
    onDelete: (resource: Resource) => void
}) {
    return <ul aria-label="Recursos" className="overflow-hidden rounded-lg border border-border-default bg-surface-default">
        {resources.map(resource => <li key={resource.id}
            className="flex flex-col gap-3 border-t border-border-default px-4 py-4 first:border-t-0 sm:flex-row sm:items-center sm:gap-4 lg:px-6">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
                <h3 className="text-label font-semibold text-text-primary [overflow-wrap:anywhere]">{resource.title}</h3>
                <p className="text-body-sm text-text-secondary [overflow-wrap:anywhere]">
                    {[
                        resource.type && (RESOURCE_TYPE_LABELS[resource.type] ?? resource.type),
                        resource.difficulty && (RESOURCE_DIFFICULTY_LABELS[resource.difficulty] ?? resource.difficulty),
                        resource.topic,
                        resource.publishedAt && `Publicado el ${new Date(resource.publishedAt).toLocaleDateString('es-ES')}`,
                    ].filter(Boolean).join(' · ') || 'Borrador sin completar'}
                </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <ResourceStatusBadge status={resource.status} />
                <Button variant="tertiary" aria-label={`Editar ${resource.title}`} onClick={() => onEdit(resource)}>Editar</Button>
                <DeleteButton aria-label={`Eliminar ${resource.title}`} onClick={() => onDelete(resource)} />
            </div>
        </li>)}
    </ul>
}
