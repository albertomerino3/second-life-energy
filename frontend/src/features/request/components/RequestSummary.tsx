import { Link } from 'react-router-dom'
import Button from '../../../components/ui/Button'
import { buttonClasses } from '../../../components/ui/buttonClasses'
import iconoEscudo from '../../../assets/icono-escudo.svg'
import type { RequestLine } from '../types/request'

interface RequestSummaryProps {
    lines: RequestLine[]
    canConfirm: boolean
    onConfirm: () => void
}

function count(value: number, one: string, many: string) {
    return `${value} ${value === 1 ? one : many}`
}

export default function RequestSummary({ lines, canConfirm, onConfirm }: RequestSummaryProps) {
    const units = lines.reduce((sum, line) => sum + line.quantity, 0)
    const kits = lines.filter(line => line.type === 'kit').reduce((sum, line) => sum + line.quantity, 0)
    const components = units - kits

    return (
        <aside aria-labelledby="resumen-solicitud" className="flex flex-col gap-4 rounded-2xl border border-border-default bg-surface-default px-5 py-6 lg:w-[340px] lg:shrink-0 lg:p-6">
            <div className="flex flex-col gap-2">
                <h2 id="resumen-solicitud" className="text-overline font-bold tracking-[2px] text-text-brand uppercase">Resumen de la solicitud</h2>
                <div className="flex flex-col rounded-lg border border-border-default px-4 py-1 text-body-sm font-semibold text-text-primary">
                    <p className="border-b border-border-default py-1">{count(lines.length, 'artículo', 'artículos')}</p>
                    <div className="border-b border-border-default pb-1.5">
                        <p className="py-1">{count(units, 'unidad', 'unidades')}</p>
                        {kits > 0 && <p className="py-0.5 pl-4 text-text-secondary">{count(kits, 'kit', 'kits')}</p>}
                        {components > 0 && <p className="py-0.5 pl-4 text-text-secondary">{count(components, 'componente', 'componentes')}</p>}
                    </div>
                    <p className="border-b border-border-default py-1">Sin pagos ni cobros</p>
                    <p className="py-1">Sin compromiso de entrega</p>
                </div>
            </div>
            <Button onClick={onConfirm} disabled={!canConfirm} aria-describedby={canConfirm ? undefined : 'solicitud-bloqueada'} className="w-full">
                Revisar y confirmar
            </Button>
            {!canConfirm && (
                <p id="solicitud-bloqueada" className="text-body-sm text-state-error">⚠ Hay artículos sin unidades disponibles. Elimínalos para poder confirmar.</p>
            )}
            <Link to="/catalogo" className={buttonClasses('secondary', 'w-full')}>Seguir añadiendo del catálogo</Link>
            <p className="flex items-start gap-2 text-body-sm font-semibold text-text-secondary">
                <img src={iconoEscudo} alt="" width={18} height={18} className="mt-px size-[18px] shrink-0" />
                Solicitud de demostración: revisarás tus datos antes de confirmar y nadie la recibirá ni tramitará.
            </p>
        </aside>
    )
}
