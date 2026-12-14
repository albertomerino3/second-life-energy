import { useId, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import Button from '../../../components/ui/Button'
import { Field, SelectInput, TextInput } from '../../../components/ui/FormField'
import { EMPTY_FILTERS } from '../types/auditLog'
import type { AuditLog, AuditLogFilters } from '../types/auditLog'
import { actionLabel, entityLabel, userLabel } from './auditLabels'

export default function AuditLogFilterBar({ logs, onApply }: {
    logs: AuditLog[]
    onApply: (filters: AuditLogFilters) => void
}) {
    const id = useId()
    const [draft, setDraft] = useState(EMPTY_FILTERS)
    const entities = [...new Set(logs.map(log => log.entity))].sort()
    const actions = [...new Set(logs.map(log => log.action))].sort()
    const users = new Map(logs.map(log => [log.userId === null ? 'system' : String(log.userId), userLabel(log)]))

    const bind = (key: keyof AuditLogFilters) => ({
        id: `${id}-${key}`,
        value: draft[key],
        onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setDraft(current => ({ ...current, [key]: event.target.value })),
    })

    function submit(event: FormEvent) {
        event.preventDefault()
        onApply(draft)
    }

    function clear() {
        setDraft(EMPTY_FILTERS)
        onApply(EMPTY_FILTERS)
    }

    return <form onSubmit={submit} aria-label="Filtrar el registro de auditoría"
        className="grid gap-4 rounded-lg border border-border-default bg-surface-default p-4 sm:grid-cols-2 lg:p-6 xl:grid-cols-3">
        <Field id={`${id}-entity`} label="Entidad">
            <SelectInput {...bind('entity')}>
                <option value="">Todas</option>
                {entities.map(entity => <option key={entity} value={entity}>{entityLabel(entity)}</option>)}
            </SelectInput>
        </Field>
        <Field id={`${id}-action`} label="Acción">
            <SelectInput {...bind('action')}>
                <option value="">Todas</option>
                {actions.map(action => <option key={action} value={action}>{actionLabel(action)}</option>)}
            </SelectInput>
        </Field>
        <Field id={`${id}-userId`} label="Persona">
            <SelectInput {...bind('userId')}>
                <option value="">Todas</option>
                {[...users].map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </SelectInput>
        </Field>
        <Field id={`${id}-from`} label="Desde">
            <TextInput {...bind('from')} type="date" />
        </Field>
        <Field id={`${id}-to`} label="Hasta">
            <TextInput {...bind('to')} type="date" />
        </Field>
        <div className="flex flex-col-reverse gap-3 self-end sm:flex-row">
            <Button variant="secondary" onClick={clear} className="sm:flex-1">Limpiar</Button>
            <Button type="submit" className="sm:flex-1">Aplicar filtros</Button>
        </div>
    </form>
}
