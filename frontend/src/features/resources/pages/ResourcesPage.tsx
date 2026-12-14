import { useId, useState } from 'react'
import Button from '../../../components/ui/Button'
import ListState from '../../../components/ui/ListState'
import ResourceList from '../components/ResourceList'
import ResourceFormDialog from '../components/ResourceFormDialog'
import ResourceDeleteDialog from '../components/ResourceDeleteDialog'
import { useResources } from '../hooks/useResources'
import type { Resource } from '../types/resource'

function ResourcesPage() {
    const titleId = useId()
    const { resources, loading, error, reload, saveResource, deleteResource } = useResources()
    const [formOpen, setFormOpen] = useState(false)
    const [selectedResource, setSelectedResource] = useState<Resource | null>(null)
    const [resourceToDelete, setResourceToDelete] = useState<Resource | null>(null)
    const [notice, setNotice] = useState('')

    function openForm(resource: Resource | null) {
        setNotice('')
        setSelectedResource(resource)
        setFormOpen(true)
    }

    return (
        <section aria-labelledby={titleId} className="flex flex-col gap-6">
            <div>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex flex-col gap-1">
                        <h2 id={titleId} className="text-h3 font-semibold text-text-heading">Recursos</h2>
                        <p className="text-body-sm text-text-secondary">Todos los recursos de la biblioteca, de cualquier autoría.</p>
                    </div>
                    <Button onClick={() => openForm(null)} disabled={loading} className="w-full shrink-0 sm:w-auto">Nuevo recurso</Button>
                </div>
                <div aria-live="polite">
                    {notice && <p className="mt-4 rounded-md border-l-4 border-state-success bg-state-success-surface px-4 py-3 text-body-sm text-text-primary">{notice}</p>}
                </div>
            </div>
            {loading ? <ListState state="loading" loadingText="Cargando recursos…" />
                : error ? <ListState state="error" title="No se pudieron cargar los recursos" onAction={() => void reload()} />
                    : resources.length === 0 ? <ListState state="empty" title="Todavía no hay recursos"
                        message="Crea el primer recurso para que aparezca en la biblioteca."
                        actionLabel="Nuevo recurso" onAction={() => openForm(null)} />
                        : <ResourceList resources={resources} onEdit={openForm}
                            onDelete={resource => { setNotice(''); setResourceToDelete(resource) }} />}
            {formOpen && <ResourceFormDialog resource={selectedResource}
                onSave={async payload => {
                    await saveResource(selectedResource?.id ?? null, payload)
                    setNotice(selectedResource ? 'Recurso actualizado.' : 'Recurso creado.')
                }}
                onClose={() => setFormOpen(false)} />}
            {resourceToDelete && <ResourceDeleteDialog resource={resourceToDelete}
                onConfirm={async () => {
                    await deleteResource(resourceToDelete.id)
                    setNotice('Recurso eliminado.')
                }}
                onClose={() => setResourceToDelete(null)} />}
        </section>
    )
}

export default ResourcesPage
