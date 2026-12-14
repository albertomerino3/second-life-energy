import type { ReactNode } from 'react'
import indicadorDisponible from '../../assets/indicador-disponible.svg'
import indicadorAgotado from '../../assets/indicador-agotado.svg'
import indicadorSimulacion from '../../assets/indicador-simulacion.svg'

export type BadgeVariant = 'disponible' | 'agotado' | 'simulacion' | 'solucion' | 'borrador' | 'rol' | 'pdf-demo' | 'enlace-externo' | 'tipo'

const styles: Record<BadgeVariant, string> = {
    disponible: 'gap-1 rounded-sm bg-state-success-surface px-2 py-1 text-state-success',
    agotado: 'gap-1 rounded-sm bg-state-disabled-bg px-2 py-1 text-state-soldout',
    simulacion: 'gap-1 rounded-sm border border-state-warning bg-state-warning-surface px-2 py-1 text-state-on-warning',
    solucion: 'h-7 rounded-full bg-state-success-surface px-3 text-state-success',
    borrador: 'h-7 rounded-full border border-state-warning bg-state-warning-surface px-3 text-state-on-warning',
    rol: 'h-7 rounded-full border border-border-default bg-bg-page px-3 text-text-primary',
    'pdf-demo': 'gap-1 rounded-sm bg-state-info-surface px-2 py-1 text-state-info',
    'enlace-externo': 'gap-1 rounded-sm border border-border-input bg-surface-default px-2 py-1 text-text-link',
    tipo: 'gap-1 rounded-sm border border-border-strong bg-surface-default px-2 py-1 text-text-secondary',
}

const defaultLabels: Partial<Record<BadgeVariant, string>> = {
    disponible: 'Disponible',
    agotado: 'Agotado',
    simulacion: 'Simulación',
    solucion: 'Solucionado',
    borrador: 'Borrador',
    'pdf-demo': 'PDF de demostración',
    'enlace-externo': '↗ Enlace externo · se abre fuera',
}

const indicators: Partial<Record<BadgeVariant, string>> = {
    disponible: indicadorDisponible,
    agotado: indicadorAgotado,
    simulacion: indicadorSimulacion,
}

interface BadgeProps {
    variant: BadgeVariant
    children?: ReactNode
    className?: string
}

export default function Badge({ variant, children, className = '' }: BadgeProps) {
    const indicator = indicators[variant]
    return (
        <span className={`inline-flex shrink-0 items-center whitespace-nowrap text-body-sm font-semibold ${styles[variant]} ${className}`.trim()}>
            {indicator && <img src={indicator} alt="" width={8} height={8} className="size-2" />}
            {children ?? defaultLabels[variant]}
        </span>
    )
}
