import { useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import Button from '../../../components/ui/Button'
import Dialog from '../../../components/ui/Dialog'
import { Field, SelectInput, TextArea, TextInput } from '../../../components/ui/FormField'
import { RESOURCE_DIFFICULTIES, RESOURCE_STATUSES, RESOURCE_TYPES } from '../types/resource'
import type { Resource, ResourcePayload } from '../types/resource'
import { RESOURCE_DIFFICULTY_LABELS, RESOURCE_STATUS_LABELS, RESOURCE_TYPE_LABELS } from './resourceLabels'

export default function ResourceFormDialog({ resource, onSave, onClose }: {
    resource: Resource | null
    onSave: (payload: ResourcePayload) => Promise<void>
    onClose: () => void
}) {
    const formId = useId()
    const submitting = useRef(false)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')
    const [values, setValues] = useState(() => ({
        title: resource?.title ?? '',
        description: resource?.description ?? '',
        type: resource?.type ?? '',
        topic: resource?.topic ?? '',
        difficulty: resource?.difficulty ?? '',
        url: resource?.url ?? '',
        status: resource?.status ?? 'draft',
    }))

    function change(field: keyof typeof values, value: string) {
        setValues(previous => ({ ...previous, [field]: value }))
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (submitting.current) return

        const type = RESOURCE_TYPES.find(item => item === values.type)
        const difficulty = RESOURCE_DIFFICULTIES.find(item => item === values.difficulty)
        const status = RESOURCE_STATUSES.find(item => item === values.status)
        const title = values.title.trim()
        const description = values.description.trim()
        const topic = values.topic.trim()
        const url = values.url.trim()

        if (!title || !status || title.length > 150 || topic.length > 100 || url.length > 500) {
            setError('Revisa el título y el estado.')
            return
        }
        if (status === 'published' && (!description || !topic || !type || !difficulty || !/^https:\/\//i.test(url))) {
            setError('Para publicar hacen falta la descripción, el tipo, el tema, la dificultad y un enlace que empiece por https://.')
            return
        }

        submitting.current = true
        setBusy(true)
        setError('')
        try {
            await onSave({
                title,
                description: description || null,
                type: type ?? null,
                topic: topic || null,
                difficulty: difficulty ?? null,
                url: url || null,
                status,
            })
            onClose()
        } catch {
            setError('No se pudo guardar el recurso. Revisa los datos e inténtalo de nuevo.')
            submitting.current = false
            setBusy(false)
        }
    }

    return <Dialog open size="md" title={resource ? 'Editar recurso' : 'Nuevo recurso'}
        onClose={() => { if (!busy) onClose() }}
        footer={<>
            <Button variant="secondary" disabled={busy} onClick={onClose}>Cancelar</Button>
            <Button type="submit" form={formId} disabled={busy}>
                {busy ? 'Guardando…' : resource ? 'Guardar cambios' : 'Crear recurso'}
            </Button>
        </>}>
        <form id={formId} onSubmit={handleSubmit} aria-busy={busy} className="flex flex-col gap-4">
            <fieldset disabled={busy} className="grid min-w-0 gap-4 sm:grid-cols-2">
                <legend className="sr-only">Datos del recurso</legend>
                <Field id={`${formId}-title`} label="Título *" className="sm:col-span-2">
                    <TextInput id={`${formId}-title`} name="title" required maxLength={150} pattern=".*\S.*" value={values.title}
                        onChange={event => change('title', event.target.value)} />
                </Field>
                <Field id={`${formId}-description`} label="Descripción" className="sm:col-span-2">
                    <TextArea id={`${formId}-description`} name="description" rows={3} value={values.description}
                        onChange={event => change('description', event.target.value)} />
                </Field>
                <Field id={`${formId}-type`} label="Tipo">
                    <SelectInput id={`${formId}-type`} name="type" value={values.type}
                        onChange={event => change('type', event.target.value)}>
                        <option value="">Selecciona un tipo</option>
                        {RESOURCE_TYPES.map(item => <option key={item} value={item}>{RESOURCE_TYPE_LABELS[item]}</option>)}
                    </SelectInput>
                </Field>
                <Field id={`${formId}-difficulty`} label="Dificultad">
                    <SelectInput id={`${formId}-difficulty`} name="difficulty" value={values.difficulty}
                        onChange={event => change('difficulty', event.target.value)}>
                        <option value="">Selecciona una dificultad</option>
                        {RESOURCE_DIFFICULTIES.map(item => <option key={item} value={item}>{RESOURCE_DIFFICULTY_LABELS[item]}</option>)}
                    </SelectInput>
                </Field>
                <Field id={`${formId}-topic`} label="Tema">
                    <TextInput id={`${formId}-topic`} name="topic" maxLength={100} pattern=".*\S.*" value={values.topic}
                        onChange={event => change('topic', event.target.value)} />
                </Field>
                <Field id={`${formId}-status`} label="Estado *">
                    <SelectInput id={`${formId}-status`} name="status" required value={values.status}
                        onChange={event => change('status', event.target.value)}>
                        {RESOURCE_STATUSES.map(item => <option key={item} value={item}>{RESOURCE_STATUS_LABELS[item]}</option>)}
                    </SelectInput>
                </Field>
                <Field id={`${formId}-url`} label="Enlace del recurso" hint="Obligatorio para publicar: dirección completa que empiece por https://" className="sm:col-span-2">
                    <TextInput id={`${formId}-url`} name="url" type="url" maxLength={500}
                        describedBy={`${formId}-url-message`} value={values.url}
                        onChange={event => change('url', event.target.value)} />
                </Field>
            </fieldset>
            {error && <p role="alert" className="rounded-md border-l-4 border-state-error bg-state-error-surface px-4 py-3 text-body-sm text-text-primary">
                <span aria-hidden="true">⚠ </span>{error}
            </p>}
        </form>
    </Dialog>
}
