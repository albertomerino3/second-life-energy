import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import flechaArriba from '../../assets/flecha-arriba.svg'
import flechaAbajo from '../../assets/flecha-abajo.svg'

interface FilterGroupProps {
    title: string
    children: ReactNode
    defaultOpen?: boolean
    className?: string
}

export function FilterGroup({ title, children, defaultOpen = true, className = '' }: FilterGroupProps) {
    const [open, setOpen] = useState(defaultOpen)
    const id = useId()
    return (
        <fieldset className={`flex flex-col gap-2 border-t border-border-default py-4 ${className}`.trim()}>
            <legend className="sr-only">{title}</legend>
            <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(value => !value)}
                className="flex h-11 w-full items-center justify-between text-left text-label font-semibold text-text-primary">
                {title}
                <img src={open ? flechaArriba : flechaAbajo} alt="" width={24} height={24} className="size-6" />
            </button>
            <div id={id} hidden={!open} className="flex flex-col">
                {children}
            </div>
        </fieldset>
    )
}

interface FilterCheckboxProps {
    label: string
    count?: number
    checked: boolean
    onChange: (checked: boolean) => void
    name?: string
    value?: string
}

export function FilterCheckbox({ label, count, checked, onChange, name, value }: FilterCheckboxProps) {
    return (
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-body text-text-primary">
            <input type="checkbox" name={name} value={value} checked={checked} onChange={event => onChange(event.target.checked)} className="peer sr-only" />
            <span aria-hidden className={`flex size-5 shrink-0 items-center justify-center rounded-sm border-2 text-body-sm font-semibold text-text-inverse peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-state-focus ${checked ? 'border-action-primary bg-action-primary' : 'border-border-input bg-surface-default'}`}>
                {checked && '✓'}
            </span>
            <span>{label}{count !== undefined && ` (${count})`}</span>
        </label>
    )
}
