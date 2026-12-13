import puntoDisponible from '../../../assets/punto-disponible.svg'
import puntoAgotado from '../../../assets/punto-agotado.svg'

interface AvailabilityTextProps {
    available: boolean
    className?: string
}

export default function AvailabilityText({ available, className = '' }: AvailabilityTextProps) {
    return (
        <span className={`inline-flex items-center gap-1.5 font-semibold whitespace-nowrap ${available ? 'text-state-success' : 'text-state-soldout'} ${className}`.trim()}>
            <img src={available ? puntoDisponible : puntoAgotado} alt="" width={8} height={8} className="size-2" />
            {available ? 'Disponible' : 'Agotado'}
        </span>
    )
}
