import { useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import Button from '../../../components/ui/Button'
import DeleteButton from '../../../components/ui/DeleteButton'
import Dialog from '../../../components/ui/Dialog'
import { Field, SelectInput, TextArea, TextInput } from '../../../components/ui/FormField'
import ListState from '../../../components/ui/ListState'
import { useArticleCategories } from '../hooks/useArticleCategories'
import { articleCategoryService } from '../services/articleCategory.Service'
import type { ArticleCategory } from '../types/articleCategory'

function CategoryDialog({ category, categories, remove, onClose, onSaved }: {
    category: ArticleCategory | null; categories: ArticleCategory[]; remove: boolean; onClose: () => void; onSaved: () => Promise<void>
}) {
    const formId = useId()
    const [name, setName] = useState(category?.name ?? '')
    const [description, setDescription] = useState(category?.description ?? '')
    const [parentCategoryId, setParentCategoryId] = useState(category?.parentCategoryId ? String(category.parentCategoryId) : '')
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')
    const submitting = useRef(false)

    async function submit(event: FormEvent) {
        event.preventDefault()
        if (submitting.current) return
        if (!remove && (!name.trim() || name.trim().length > 100 || description.trim().length > 255)) {
            setError('Escribe un nombre de 1 a 100 caracteres y una descripción de 255 como máximo.')
            return
        }
        submitting.current = true
        setBusy(true)
        setError('')
        const payload = {
            name: name.trim(),
            description: description.trim() || null,
            parentCategoryId: parentCategoryId ? Number(parentCategoryId) : null,
        }
        try {
            if (remove && category) await articleCategoryService.remove(category.id)
            else if (category) await articleCategoryService.update(category.id, payload)
            else await articleCategoryService.create(payload)
        } catch {
            setError(remove
                ? 'No se pudo eliminar la categoría. Comprueba que no tenga artículos ni subcategorías.'
                : 'No se pudo guardar la categoría. Comprueba que el nombre no esté repetido e inténtalo de nuevo.')
            submitting.current = false
            setBusy(false)
            return
        }
        await onSaved()
        onClose()
    }

    return <Dialog open size={remove ? 'sm' : 'md'} title={remove ? 'Eliminar categoría' : category ? 'Editar categoría' : 'Nueva categoría'}
        onClose={() => { if (!busy) onClose() }}
        footer={<>
            <Button variant="secondary" disabled={busy} onClick={onClose}>Cancelar</Button>
            <Button type="submit" form={formId} variant={remove ? 'destructive' : 'primary'} disabled={busy}>
                {busy ? (remove ? 'Eliminando…' : 'Guardando…') : remove ? 'Eliminar' : category ? 'Guardar cambios' : 'Crear categoría'}
            </Button>
        </>}>
        <form id={formId} onSubmit={submit} aria-busy={busy} className="flex flex-col gap-4">
            {remove
                ? <p className="text-body text-text-primary [overflow-wrap:anywhere]">
                    ¿Quieres eliminar la categoría <strong className="font-semibold">{category?.name}</strong>? Esta acción no se puede deshacer.
                </p>
                : <>
                    <Field id={`${formId}-name`} label="Nombre *">
                        <TextInput id={`${formId}-name`} required maxLength={100} pattern=".*\S.*" value={name} disabled={busy}
                            onChange={event => setName(event.target.value)} />
                    </Field>
                    <Field id={`${formId}-description`} label="Descripción (opcional)" hint="Máximo 255 caracteres.">
                        <TextArea id={`${formId}-description`} rows={3} maxLength={255} value={description} disabled={busy}
                            describedBy={`${formId}-description-message`}
                            onChange={event => setDescription(event.target.value)} />
                    </Field>
                    <Field id={`${formId}-parent`} label="Categoría padre (opcional)">
                        <SelectInput id={`${formId}-parent`} value={parentCategoryId} disabled={busy}
                            onChange={event => setParentCategoryId(event.target.value)}>
                            <option value="">Ninguna</option>
                            {categories.filter(item => item.id !== category?.id).map(item =>
                                <option key={item.id} value={item.id}>{item.name}</option>)}
                        </SelectInput>
                    </Field>
                </>}
            {error && <p role="alert" className="rounded-md border-l-4 border-state-error bg-state-error-surface px-4 py-3 text-body-sm text-text-primary">
                <span aria-hidden="true">⚠ </span>{error}
            </p>}
        </form>
    </Dialog>
}

export default function ArticleCategoriesPage() {
    const titleId = useId()
    const { categories, loading, error, reload } = useArticleCategories()
    const [dialog, setDialog] = useState<{ category: ArticleCategory | null; remove: boolean } | null>(null)
    const names = new Map(categories.map(category => [category.id, category.name]))

    return <section aria-labelledby={titleId} className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-col gap-1">
                <h2 id={titleId} className="text-h3 font-semibold text-text-heading">Categorías</h2>
                <p className="text-body-sm text-text-secondary">Categorías y subcategorías con las que se organiza el catálogo.</p>
            </div>
            <Button disabled={loading} onClick={() => setDialog({ category: null, remove: false })} className="w-full shrink-0 sm:w-auto">Nueva categoría</Button>
        </div>
        {loading ? <ListState state="loading" loadingText="Cargando categorías…" />
            : error ? <ListState state="error" title="No se pudieron cargar las categorías" onAction={() => void reload()} />
                : categories.length === 0 ? <ListState state="empty" title="Todavía no hay categorías"
                    message="Crea una categoría para poder añadir artículos al catálogo."
                    actionLabel="Nueva categoría" onAction={() => setDialog({ category: null, remove: false })} />
                    : <ul aria-label="Categorías" className="overflow-hidden rounded-lg border border-border-default bg-surface-default">
                        {categories.map(category => <li key={category.id}
                            className="flex flex-col gap-3 border-t border-border-default px-4 py-4 first:border-t-0 sm:flex-row sm:items-center sm:gap-4 lg:px-6">
                            <div className="flex min-w-0 flex-1 flex-col gap-1">
                                <h3 className="text-label font-semibold text-text-primary [overflow-wrap:anywhere]">{category.name}</h3>
                                {category.parentCategoryId && <p className="text-body-sm text-text-secondary [overflow-wrap:anywhere]">
                                    Categoría padre: {names.get(category.parentCategoryId) ?? 'Categoría desconocida'}
                                </p>}
                                {category.description && <p className="text-body-sm text-text-secondary [overflow-wrap:anywhere]">{category.description}</p>}
                            </div>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                                <Button variant="tertiary" aria-label={`Editar ${category.name}`} onClick={() => setDialog({ category, remove: false })}>Editar</Button>
                                <DeleteButton aria-label={`Eliminar ${category.name}`} onClick={() => setDialog({ category, remove: true })} />
                            </div>
                        </li>)}
                    </ul>}
        {dialog && <CategoryDialog {...dialog} categories={categories} onClose={() => setDialog(null)} onSaved={reload} />}
    </section>
}
