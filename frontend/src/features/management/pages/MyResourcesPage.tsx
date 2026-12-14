import { useCallback, useEffect, useRef, useState } from 'react'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import Dialog from '../../../components/ui/Dialog'
import ListState from '../../../components/ui/ListState'
import { useSession } from '../../../hooks/useSession'
import { apiFetch } from '../../../services/api'
import { articleResourceService } from '../../articleResource/services/articleResource.Service'
import type { ArticleResource } from '../../articleResource/types/articleResource'
import { resourceService } from '../../resources/services/resourceService'
import type { ResourceStatus } from '../../resources/types/resource'
import ResourceEditor from '../components/ResourceEditor'
import { RESOURCE_DIFFICULTY_LABELS, RESOURCE_TYPE_LABELS, emptyForm, toForm, toPayload, validateResource } from '../services/resourceForm'
import type { ResourceErrors, ResourceForm, ResourceItem } from '../services/resourceForm'

interface KitOption {
    id: number
    name: string
    createdById: number
}

interface Editing {
    resource?: ResourceItem
    errors?: ResourceErrors
}

function errorText(error: unknown) {
    return error instanceof Error ? error.message : 'No se pudo completar la acción.'
}

export default function MyResourcesPage() {
    const session = useSession()
    const [resources, setResources] = useState<ResourceItem[]>([])
    const [kits, setKits] = useState<KitOption[]>([])
    const [links, setLinks] = useState<ArticleResource[]>([])
    const [state, setState] = useState<'loading' | 'error' | 'ready'>('loading')
    const [editing, setEditing] = useState<Editing | null>(null)
    const [saving, setSaving] = useState(false)
    const [busyId, setBusyId] = useState<number | null>(null)
    const [editorError, setEditorError] = useState('')
    const [actionError, setActionError] = useState('')
    const [message, setMessage] = useState('')
    const [toDelete, setToDelete] = useState<ResourceItem | null>(null)
    const messageRef = useRef<HTMLParagraphElement>(null)

    const refresh = useCallback(() => Promise.all([
        resourceService.getAll() as Promise<ResourceItem[]>,
        apiFetch<KitOption[]>('/articles?type=kit', { method: 'GET' }),
        articleResourceService.getAll().catch(() => [] as ArticleResource[]),
    ]).then(([all, kitList, linkList]) => {
        setResources(all)
        setKits(kitList.map(kit => ({ id: kit.id, name: kit.name, createdById: kit.createdById })))
        setLinks(linkList)
        setState('ready')
    }), [])

    const load = useCallback(() => {
        setState('loading')
        refresh().catch(() => setState('error'))
    }, [refresh])

    useEffect(() => {
        refresh().catch(() => setState('error'))
    }, [refresh])

    if (!session) return null

    const isAdmin = session.role === 'admin'
    const authorName = session.name ?? session.username
    const mine = resources.filter(resource => isAdmin || resource.authorId === session.userId)
    const drafts = mine.filter(resource => resource.status === 'draft').length
    const published = mine.length - drafts
    const topics = [...new Set(resources.flatMap(resource => resource.topic ? [resource.topic] : []))].sort((a, b) => a.localeCompare(b, 'es'))
    const ownKits = kits.filter(kit => isAdmin || kit.createdById === session.userId)

    function kitFor(resourceId: number) {
        return links.find(link => link.resourceId === resourceId && ownKits.some(kit => kit.id === link.articleId))?.articleId
    }

    function summary(resource: ResourceItem) {
        const author = resource.author?.name ?? (resource.authorId === session?.userId ? authorName : `#${resource.authorId}`)
        return [
            resource.type && RESOURCE_TYPE_LABELS[resource.type],
            resource.difficulty && RESOURCE_DIFFICULTY_LABELS[resource.difficulty],
            resource.topic,
            `Autoría: ${author}`,
        ].filter(Boolean).join(' · ')
    }

    function announce(text: string) {
        setMessage(text)
        window.setTimeout(() => messageRef.current?.focus())
    }

    function openEditor(resource?: ResourceItem, errors?: ResourceErrors) {
        setEditorError('')
        setActionError('')
        setEditing({ resource, errors })
    }

    async function save(form: ResourceForm, status: ResourceStatus) {
        const resource = editing?.resource
        setSaving(true)
        setEditorError('')
        try {
            const payload = toPayload(form, status)
            const saved = resource ? await resourceService.update(resource.id, payload) : await resourceService.create(payload)
            const current = resource ? kitFor(resource.id) : undefined
            const next = form.kitId ? Number(form.kitId) : undefined
            if (current !== next) {
                if (current) await articleResourceService.remove(current, saved.id)
                if (next) await articleResourceService.create({ articleId: next, resourceId: saved.id })
            }
            setEditing(null)
            announce(status === 'published' ? `«${payload.title}» está publicado.` : `«${payload.title}» se ha guardado como borrador.`)
            await refresh()
        } catch (error) {
            setEditorError(errorText(error))
        } finally {
            setSaving(false)
        }
    }

    async function toggleStatus(resource: ResourceItem) {
        const next: ResourceStatus = resource.status === 'draft' ? 'published' : 'draft'
        const form = toForm(resource, kitFor(resource.id))
        if (next === 'published') {
            const errors = validateResource(form, true)
            if (Object.values(errors).some(Boolean)) {
                openEditor(resource, errors)
                return
            }
        }
        setBusyId(resource.id)
        setActionError('')
        try {
            await resourceService.update(resource.id, toPayload(form, next))
            announce(next === 'published' ? `«${resource.title}» está publicado.` : `«${resource.title}» se ha retirado y vuelve a ser un borrador.`)
            await refresh()
        } catch (error) {
            setActionError(errorText(error))
        } finally {
            setBusyId(null)
        }
    }

    async function confirmDelete() {
        if (!toDelete) return
        setSaving(true)
        try {
            await resourceService.remove(toDelete.id)
            setEditing(null)
            announce(`«${toDelete.title}» se ha eliminado.`)
            setToDelete(null)
            await refresh()
        } catch (error) {
            setEditorError(errorText(error))
            setToDelete(null)
        } finally {
            setSaving(false)
        }
    }

    const editingResource = editing?.resource

    return (
        <>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="flex flex-1 flex-wrap items-center gap-2">
                    <Badge variant="borrador">Borradores ({drafts})</Badge>
                    <Badge variant="disponible">Publicados ({published})</Badge>
                </div>
                <Button onClick={() => openEditor()} disabled={state !== 'ready'} className="w-full sm:w-auto">Nuevo recurso</Button>
            </div>

            <p ref={messageRef} tabIndex={-1} role="status" aria-live="polite" className="text-body-sm text-state-success outline-none empty:hidden">{message}</p>
            {actionError && <p role="alert" className="text-body-sm text-state-error">⚠ {actionError}</p>}

            {state === 'loading' && <ListState state="loading" loadingText="Cargando tus recursos…" />}
            {state === 'error' && <ListState state="error" title="No se pudieron cargar los recursos" onAction={load} />}
            {state === 'ready' && mine.length === 0 && (
                <ListState
                    state="empty"
                    title="Todavía no tienes recursos"
                    message="Crea un borrador con solo el título y complétalo cuando quieras publicarlo."
                    actionLabel="Nuevo recurso"
                    onAction={() => openEditor()}
                />
            )}
            {state === 'ready' && mine.length > 0 && (
                <ul aria-label="Mis recursos" className="overflow-hidden rounded-lg border border-border-default bg-surface-default">
                    {mine.map(resource => {
                        const isDraft = resource.status === 'draft'
                        const busy = busyId === resource.id
                        return (
                            <li key={resource.id} className="flex flex-col items-start gap-4 border-t border-border-default px-6 py-4 first:border-t-0 lg:flex-row lg:items-center">
                                <div className="flex min-w-0 flex-1 flex-col gap-1">
                                    <h2 className="text-label font-semibold text-text-primary">{resource.title}</h2>
                                    <p className="text-body-sm text-text-secondary">{summary(resource)}</p>
                                </div>
                                {isDraft ? <Badge variant="borrador" /> : <Badge variant="disponible">Publicado</Badge>}
                                <div className="flex gap-2">
                                    <Button variant="tertiary" aria-label={`Editar ${resource.title}`} disabled={busy} onClick={() => openEditor(resource)}>Editar</Button>
                                    {isDraft ? (
                                        <Button variant="secondary" aria-label={`Publicar ${resource.title}`} disabled={busy} onClick={() => void toggleStatus(resource)}>Publicar</Button>
                                    ) : (
                                        <Button variant="tertiary" aria-label={`Retirar ${resource.title}`} disabled={busy} onClick={() => void toggleStatus(resource)}>Retirar</Button>
                                    )}
                                </div>
                            </li>
                        )
                    })}
                </ul>
            )}

            {editing && (
                <ResourceEditor
                    key={editingResource?.id ?? 'nuevo'}
                    resource={editingResource}
                    initialForm={editingResource ? toForm(editingResource, kitFor(editingResource.id)) : emptyForm()}
                    initialErrors={editing.errors}
                    authorName={editingResource?.author?.name ?? authorName}
                    kits={ownKits}
                    topics={topics}
                    saving={saving}
                    error={editorError}
                    onSave={(form, status) => void save(form, status)}
                    onCancel={() => setEditing(null)}
                    onDelete={editingResource ? () => setToDelete(editingResource) : undefined}
                />
            )}

            <Dialog
                title="Eliminar recurso"
                open={!!toDelete}
                onClose={() => setToDelete(null)}
                footer={(
                    <>
                        <Button variant="secondary" onClick={() => setToDelete(null)} disabled={saving}>Cancelar</Button>
                        <Button variant="destructive" onClick={() => void confirmDelete()} disabled={saving}>Eliminar recurso</Button>
                    </>
                )}
            >
                <p className="text-body text-text-primary">
                    Se eliminará «{toDelete?.title}» y sus enlaces con kits. Esta acción no se puede deshacer.
                </p>
            </Dialog>
        </>
    )
}
