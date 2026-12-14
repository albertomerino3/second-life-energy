import { useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import Button from '../../../components/ui/Button'
import Dialog from '../../../components/ui/Dialog'
import { Field, SelectInput, TextArea, TextInput } from '../../../components/ui/FormField'
import { ARTICLE_TYPES } from '../types/article'
import { ARTICLE_TYPE_LABELS } from './articleLabels'
import type { ArticleListItem, ArticlePayload, CategoryOption } from '../types/article'

export default function ArticleFormDialog({ article, categories, onSubmit, onClose }: {
    article: ArticleListItem | null
    categories: CategoryOption[]
    onSubmit: (payload: ArticlePayload) => Promise<void>
    onClose: () => void
}) {
    const formId = useId()
    const submitting = useRef(false)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')
    const [values, setValues] = useState(() => ({
        categoryId: article ? String(article.categoryId) : '',
        name: article?.name ?? '',
        description: article?.description ?? '',
        type: article?.type ?? '',
        specifications: article?.specifications ?? '',
        stock: String(article?.stock ?? 0),
    }))
    const noCategories = categories.length === 0

    function change(field: keyof typeof values, value: string) {
        setValues(previous => ({ ...previous, [field]: value }))
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (submitting.current) return

        const type = ARTICLE_TYPES.find(item => item === values.type)
        const categoryId = Number(values.categoryId)
        const name = values.name.trim()
        const description = values.description.trim()
        const stock = Number(values.stock)

        if (!categories.some(category => category.id === categoryId) || !name || name.length > 150
            || !description || !type || !values.stock.trim() || !Number.isInteger(stock) || stock < 0) {
            setError('Revisa la categoría, el nombre, la descripción, el tipo y el stock.')
            return
        }

        submitting.current = true
        setBusy(true)
        setError('')
        try {
            await onSubmit({ categoryId, name, description, type, specifications: values.specifications.trim() || null, stock })
            onClose()
        } catch {
            setError('No se pudo guardar el artículo. Revisa los datos e inténtalo de nuevo.')
            submitting.current = false
            setBusy(false)
        }
    }

    return <Dialog open size="md" title={article ? 'Editar artículo' : 'Nuevo artículo'}
        onClose={() => { if (!busy) onClose() }}
        footer={<>
            <Button variant="secondary" disabled={busy} onClick={onClose}>Cancelar</Button>
            <Button type="submit" form={formId} disabled={busy || noCategories}>
                {busy ? 'Guardando…' : article ? 'Guardar cambios' : 'Crear artículo'}
            </Button>
        </>}>
        <form id={formId} onSubmit={handleSubmit} aria-busy={busy} className="flex flex-col gap-4">
            {noCategories && <p role="status" className="rounded-md border-l-4 border-state-info bg-state-info-surface px-4 py-3 text-body-sm text-text-primary">
                No hay categorías. Crea una en la sección Categorías antes de guardar un artículo.
            </p>}
            <fieldset disabled={busy || noCategories} className="grid min-w-0 gap-4 sm:grid-cols-2">
                <legend className="sr-only">Datos del artículo</legend>
                <Field id={`${formId}-category`} label="Categoría *">
                    <SelectInput id={`${formId}-category`} name="categoryId" required value={values.categoryId}
                        onChange={event => change('categoryId', event.target.value)}>
                        <option value="">Selecciona una categoría</option>
                        {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
                    </SelectInput>
                </Field>
                <Field id={`${formId}-type`} label="Tipo *">
                    <SelectInput id={`${formId}-type`} name="type" required value={values.type}
                        onChange={event => change('type', event.target.value)}>
                        <option value="">Selecciona un tipo</option>
                        {ARTICLE_TYPES.map(item => <option key={item} value={item}>{ARTICLE_TYPE_LABELS[item]}</option>)}
                    </SelectInput>
                </Field>
                <Field id={`${formId}-name`} label="Nombre *" hint="Máximo 150 caracteres." className="sm:col-span-2">
                    <TextInput id={`${formId}-name`} name="name" required maxLength={150} pattern=".*\S.*"
                        describedBy={`${formId}-name-message`} value={values.name}
                        onChange={event => change('name', event.target.value)} />
                </Field>
                <Field id={`${formId}-description`} label="Descripción *" className="sm:col-span-2">
                    <TextArea id={`${formId}-description`} name="description" required rows={3} value={values.description}
                        onChange={event => change('description', event.target.value)} />
                </Field>
                <Field id={`${formId}-specifications`} label="Especificaciones (opcional)" className="sm:col-span-2">
                    <TextArea id={`${formId}-specifications`} name="specifications" rows={3} value={values.specifications}
                        onChange={event => change('specifications', event.target.value)} />
                </Field>
                <Field id={`${formId}-stock`} label="Stock *" hint="Unidades disponibles (0 o más).">
                    <TextInput id={`${formId}-stock`} name="stock" type="number" required min="0" step="1" inputMode="numeric"
                        describedBy={`${formId}-stock-message`} value={values.stock}
                        onChange={event => change('stock', event.target.value)} />
                </Field>
            </fieldset>
            {error && <p role="alert" className="rounded-md border-l-4 border-state-error bg-state-error-surface px-4 py-3 text-body-sm text-text-primary">
                <span aria-hidden="true">⚠ </span>{error}
            </p>}
        </form>
    </Dialog>
}
