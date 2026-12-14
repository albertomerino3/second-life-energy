import { useId } from 'react'

interface QuantitySelectorProps {
    value: number
    max: number
    kind: 'kit' | 'component'
    onChange: (value: number) => void
    disabled?: boolean
    min?: number
    label?: string
}

const stepClasses = (enabled: boolean) => enabled
    ? 'border-border-input bg-surface-default text-action-secondary hover:bg-action-ghost-active'
    : 'border-state-disabled-border bg-state-disabled-bg text-state-disabled-text'

export default function QuantitySelector({ value, max, kind, onChange, disabled = false, min = 1, label = 'Cantidad' }: QuantitySelectorProps) {
    const id = useId()
    const canDecrease = !disabled && value > min
    const canIncrease = !disabled && value < max
    const atLimit = !disabled && value >= max
    const message = disabled
        ? 'Agotado · no se puede añadir'
        : atLimit
            ? kind === 'kit' ? 'Máx. 1 unidad por kit · límite alcanzado' : `Has alcanzado el máximo: ${max} unidades por componente`
            : value <= min
                ? `Mínimo 1 unidad · Máx. ${max} por componente`
                : `Máx. ${max} unidades por componente`

    return (
        <div className="flex flex-col gap-2" role="group" aria-labelledby={`${id}-label`}>
            <span id={`${id}-label`} className="text-body-sm font-semibold text-text-primary">{label}</span>
            <div className="flex items-center gap-2">
                <button type="button" aria-label="Restar una unidad" disabled={!canDecrease} onClick={() => onChange(value - 1)}
                    className={`flex size-11 items-center justify-center rounded-md border text-subtitle font-semibold ${stepClasses(canDecrease)}`}>
                    −
                </button>
                <output aria-live="polite" className={`flex h-11 w-14 items-center justify-center rounded-md border text-label font-semibold ${disabled ? 'border-state-disabled-border bg-state-disabled-bg text-state-disabled-text' : 'border-border-default bg-surface-default text-text-primary'}`}>
                    {disabled ? 0 : value}
                </output>
                <button type="button" aria-label="Sumar una unidad" disabled={!canIncrease} onClick={() => onChange(value + 1)}
                    className={`flex size-11 items-center justify-center rounded-md border text-subtitle font-semibold ${stepClasses(canIncrease)}`}>
                    +
                </button>
            </div>
            <p className={`text-caption ${atLimit ? 'text-state-on-warning' : 'text-text-secondary'}`}>{message}</p>
        </div>
    )
}
