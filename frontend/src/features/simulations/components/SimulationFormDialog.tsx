import { useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import Button from '../../../components/ui/Button'
import Dialog from '../../../components/ui/Dialog'
import { Field, SelectInput, TextArea, TextInput } from '../../../components/ui/FormField'
import { SIMULATION_PLATFORMS } from '../types/simulation'
import { SIMULATION_PLATFORM_LABELS } from './simulationLabels'
import type { Simulation, SimulationPayload } from '../types/simulation'

export default function SimulationFormDialog({ simulation, onSave, onClose }: {
    simulation: Simulation | null
    onSave: (payload: SimulationPayload) => Promise<void>
    onClose: () => void
}) {
    const formId = useId()
    const submitting = useRef(false)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')
    const [values, setValues] = useState(() => ({
        title: simulation?.title ?? '',
        description: simulation?.description ?? '',
        platform: simulation?.platform ?? '',
        url: simulation?.url ?? '',
        objectives: simulation?.objectives ?? '',
        materials: simulation?.materials ?? '',
    }))

    function change(field: keyof typeof values, value: string) {
        setValues(previous => ({ ...previous, [field]: value }))
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (submitting.current) return

        const platform = SIMULATION_PLATFORMS.find(item => item === values.platform)
        const title = values.title.trim()
        const description = values.description.trim()
        const url = values.url.trim()
        const objectives = values.objectives.trim()
        const materials = values.materials.trim()

        if (!title || !description || !platform || !url || !objectives || !materials
            || title.length > 150 || url.length > 500 || !/^https?:\/\//i.test(url)) {
            setError('Revisa el título, la descripción, la plataforma, el enlace (http o https), los objetivos y los materiales.')
            return
        }

        submitting.current = true
        setBusy(true)
        setError('')
        try {
            await onSave({ title, description, platform, url, objectives, materials })
            onClose()
        } catch {
            setError('No se pudo guardar la simulación. Revisa los datos e inténtalo de nuevo.')
            submitting.current = false
            setBusy(false)
        }
    }

    return <Dialog open size="md" title={simulation ? 'Editar simulación' : 'Nueva simulación'}
        onClose={() => { if (!busy) onClose() }}
        footer={<>
            <Button variant="secondary" disabled={busy} onClick={onClose}>Cancelar</Button>
            <Button type="submit" form={formId} disabled={busy}>
                {busy ? 'Guardando…' : simulation ? 'Guardar cambios' : 'Crear simulación'}
            </Button>
        </>}>
        <form id={formId} onSubmit={handleSubmit} aria-busy={busy} className="flex flex-col gap-4">
            <fieldset disabled={busy} className="grid min-w-0 gap-4 sm:grid-cols-2">
                <legend className="sr-only">Datos de la simulación</legend>
                <Field id={`${formId}-title`} label="Título *" className="sm:col-span-2">
                    <TextInput id={`${formId}-title`} name="title" required maxLength={150} pattern=".*\S.*" value={values.title}
                        onChange={event => change('title', event.target.value)} />
                </Field>
                <Field id={`${formId}-description`} label="Descripción *" className="sm:col-span-2">
                    <TextArea id={`${formId}-description`} name="description" required rows={3} value={values.description}
                        onChange={event => change('description', event.target.value)} />
                </Field>
                <Field id={`${formId}-platform`} label="Plataforma *">
                    <SelectInput id={`${formId}-platform`} name="platform" required value={values.platform}
                        onChange={event => change('platform', event.target.value)}>
                        <option value="">Selecciona una plataforma</option>
                        {SIMULATION_PLATFORMS.map(item => <option key={item} value={item}>{SIMULATION_PLATFORM_LABELS[item]}</option>)}
                    </SelectInput>
                </Field>
                <Field id={`${formId}-url`} label="Enlace *" hint="Debe empezar por http:// o https://">
                    <TextInput id={`${formId}-url`} name="url" type="url" required maxLength={500} pattern="https?://.+"
                        describedBy={`${formId}-url-message`} value={values.url}
                        onChange={event => change('url', event.target.value)} />
                </Field>
                <Field id={`${formId}-objectives`} label="Objetivos *" className="sm:col-span-2">
                    <TextArea id={`${formId}-objectives`} name="objectives" required rows={3} value={values.objectives}
                        onChange={event => change('objectives', event.target.value)} />
                </Field>
                <Field id={`${formId}-materials`} label="Materiales *" className="sm:col-span-2">
                    <TextArea id={`${formId}-materials`} name="materials" required rows={3} value={values.materials}
                        onChange={event => change('materials', event.target.value)} />
                </Field>
            </fieldset>
            {error && <p role="alert" className="rounded-md border-l-4 border-state-error bg-state-error-surface px-4 py-3 text-body-sm text-text-primary">
                <span aria-hidden="true">⚠ </span>{error}
            </p>}
        </form>
    </Dialog>
}
