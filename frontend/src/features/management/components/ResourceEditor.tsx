import { useEffect, useRef, useState } from 'react'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import DeleteButton from '../../../components/ui/DeleteButton'
import { Field, SelectInput, TextInput } from '../../../components/ui/FormField'
import { RESOURCE_DIFFICULTIES, RESOURCE_TYPES } from '../../resources/types/resource'
import type { ResourceDifficulty, ResourceStatus, ResourceType } from '../../resources/types/resource'
import { RESOURCE_DIFFICULTY_LABELS, RESOURCE_TYPE_LABELS, validateResource } from '../services/resourceForm'
import type { ResourceErrors, ResourceForm, ResourceItem } from '../services/resourceForm'
import Notice from './Notice'

interface ResourceEditorProps {
    resource?: ResourceItem
    initialForm: ResourceForm
    initialErrors?: ResourceErrors
    authorName: string
    kits: { id: number; name: string }[]
    topics: string[]
    saving: boolean
    error: string
    onSave: (form: ResourceForm, status: ResourceStatus) => void
    onCancel: () => void
    onDelete?: () => void
}

const FIELD_ORDER: (keyof ResourceForm)[] = ['title', 'type', 'description', 'url', 'topic', 'difficulty']

const FIELD_IDS: Record<keyof ResourceForm, string> = {
    title: 'recurso-titulo',
    type: 'recurso-tipo',
    description: 'recurso-descripcion',
    url: 'recurso-enlace',
    topic: 'recurso-categoria',
    difficulty: 'recurso-dificultad',
    kitId: 'recurso-kit',
}

export default function ResourceEditor({ resource, initialForm, initialErrors = {}, authorName, kits, topics, saving, error, onSave, onCancel, onDelete }: ResourceEditorProps) {
    const [form, setForm] = useState(initialForm)
    const [errors, setErrors] = useState<ResourceErrors>(initialErrors)
    const headingRef = useRef<HTMLHeadingElement>(null)
    const published = resource?.status === 'published'

    useEffect(() => {
        headingRef.current?.focus()
    }, [])

    function update<K extends keyof ResourceForm>(key: K, value: ResourceForm[K]) {
        setForm(current => ({ ...current, [key]: value }))
        if (errors[key]) setErrors(current => ({ ...current, [key]: undefined }))
    }

    function submit(status: ResourceStatus) {
        const found = validateResource(form, status === 'published')
        setErrors(found)
        const first = FIELD_ORDER.find(key => found[key])
        if (first) {
            document.getElementById(FIELD_IDS[first])?.focus()
            return
        }
        onSave(form, status)
    }

    function control(key: keyof ResourceForm) {
        return { id: FIELD_IDS[key], hasError: !!errors[key], describedBy: errors[key] ? `${FIELD_IDS[key]}-message` : undefined }
    }

    return (
        <section aria-labelledby="recurso-editor-titulo" className="flex flex-col gap-4 rounded-lg border border-border-default bg-surface-default p-6">
            <div className="flex items-center gap-3">
                <h2 id="recurso-editor-titulo" ref={headingRef} tabIndex={-1} className="min-w-0 flex-1 text-subtitle font-semibold text-text-heading outline-none lg:text-h3">
                    {resource ? `Editar · ${resource.title}` : 'Nuevo recurso'}
                </h2>
                {published ? <Badge variant="disponible">Publicado</Badge> : <Badge variant="borrador" />}
            </div>
            <Notice tone="info" icon={false}>
                Validaciones distintas: para guardar un borrador basta el título. Para publicar se exigen título, tipo, descripción, categoría, dificultad y un enlace HTTPS válido. Sin subida real de archivos: solo enlace o datos de demostración.
            </Notice>
            <div className="grid gap-4 lg:max-w-[726px] lg:grid-cols-2">
                <Field id={FIELD_IDS.title} label="Título *" error={errors.title}>
                    <TextInput {...control('title')} value={form.title} maxLength={150} onChange={event => update('title', event.target.value)} />
                </Field>
                <Field id={FIELD_IDS.type} label="Tipo *" error={errors.type}>
                    <SelectInput {...control('type')} value={form.type} onChange={event => update('type', event.target.value as ResourceType | '')}>
                        <option value="">Selecciona un tipo</option>
                        {RESOURCE_TYPES.map(type => <option key={type} value={type}>{RESOURCE_TYPE_LABELS[type]}</option>)}
                    </SelectInput>
                </Field>
                <Field id={FIELD_IDS.description} label="Descripción *" error={errors.description} className="lg:col-span-2">
                    <TextInput {...control('description')} value={form.description} onChange={event => update('description', event.target.value)} />
                </Field>
                <Field id={FIELD_IDS.url} label="Enlace del recurso (HTTPS) *" error={errors.url}>
                    <TextInput {...control('url')} type="url" inputMode="url" value={form.url} maxLength={500} onChange={event => update('url', event.target.value)} />
                </Field>
                <Field id={FIELD_IDS.topic} label="Categoría *" error={errors.topic}>
                    <TextInput {...control('topic')} list="recurso-categorias" value={form.topic} maxLength={100} onChange={event => update('topic', event.target.value)} />
                    <datalist id="recurso-categorias">
                        {topics.map(topic => <option key={topic} value={topic} />)}
                    </datalist>
                </Field>
                <Field id={FIELD_IDS.difficulty} label="Dificultad *" error={errors.difficulty}>
                    <SelectInput {...control('difficulty')} value={form.difficulty} onChange={event => update('difficulty', event.target.value as ResourceDifficulty | '')}>
                        <option value="">Selecciona la dificultad</option>
                        {RESOURCE_DIFFICULTIES.map(level => <option key={level} value={level}>{RESOURCE_DIFFICULTY_LABELS[level]}</option>)}
                    </SelectInput>
                </Field>
                <Field id={FIELD_IDS.kitId} label="Kit relacionado">
                    <SelectInput id={FIELD_IDS.kitId} value={form.kitId} onChange={event => update('kitId', event.target.value)}>
                        <option value="">Sin kit relacionado</option>
                        {kits.map(kit => <option key={kit.id} value={kit.id}>{kit.name}</option>)}
                    </SelectInput>
                </Field>
                <Field id="recurso-autoria" label="Autoría">
                    <TextInput id="recurso-autoria" value={authorName} disabled readOnly />
                </Field>
            </div>
            {error && <p role="alert" className="text-body-sm text-state-error">⚠ {error}</p>}
            <div className="flex flex-wrap items-center gap-3">
                <Button variant="secondary" disabled={saving} onClick={() => submit('draft')}>Guardar borrador</Button>
                <Button disabled={saving} onClick={() => submit('published')}>{published ? 'Guardar cambios' : 'Publicar'}</Button>
                <Button variant="tertiary" disabled={saving} onClick={onCancel}>Cancelar</Button>
                {onDelete && <DeleteButton disabled={saving} onClick={onDelete} className="sm:ml-auto">Eliminar</DeleteButton>}
            </div>
        </section>
    )
}
