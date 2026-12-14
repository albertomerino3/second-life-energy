import { Link } from 'react-router-dom'
import Badge from './Badge'
import Button from './Button'
import { buttonClasses } from './buttonClasses'
import puntoDisponible from '../../assets/punto-disponible.svg'
import puntoAgotado from '../../assets/punto-agotado.svg'

export interface CardDetail {
    label: string
    value: string
}

interface ProductCardProps {
    title: string
    href: string
    photo: string
    fallbackPhoto?: string
    photoAlt?: string
    typeLabel: string
    available: boolean
    details: CardDetail[]
    onAdd?: () => void
    addLabel?: string
    addDisabled?: boolean
    headingLevel?: 'h2' | 'h3'
}

export default function ProductCard({ title, href, photo, fallbackPhoto, photoAlt = '', typeLabel, available, details, onAdd, addLabel = 'Añadir a mi solicitud', addDisabled = false, headingLevel = 'h2' }: ProductCardProps) {
    const Heading = headingLevel
    return (
        <article className="flex flex-col overflow-hidden rounded-lg border border-border-default bg-surface-default md:flex-row md:items-stretch md:gap-5 md:pr-5">
            <Link to={href} tabIndex={-1} aria-hidden className="relative block h-40 w-full shrink-0 bg-surface-muted md:h-auto md:min-h-[182px] md:w-[300px]">
                <img
                    src={photo}
                    alt={photoAlt}
                    loading="lazy"
                    onError={event => {
                        const image = event.currentTarget
                        if (!fallbackPhoto || image.dataset.fallback) return
                        image.dataset.fallback = 'true'
                        image.src = fallbackPhoto
                    }}
                    className={`absolute inset-0 size-full object-cover ${available ? '' : 'opacity-55'}`}
                />
                <span className="absolute top-2 left-2 flex gap-2">
                    <Badge variant="tipo">{typeLabel}</Badge>
                    {!available && <Badge variant="agotado" />}
                </span>
            </Link>
            <div className="flex flex-1 flex-col gap-2 p-4 md:gap-1.5 md:px-0 md:py-5">
                <Heading className="text-[1.125rem] leading-[1.625rem] font-bold text-text-heading md:text-catalog">
                    <Link to={href} className="hover:text-text-link hover:underline">{title}</Link>
                </Heading>
                <dl className="flex flex-col gap-0.5 text-body-sm">
                    {details.map(detail => (
                        <div key={detail.label}>
                            <dt className="inline text-text-secondary">{detail.label}: </dt>
                            <dd className="inline text-text-primary">{detail.value}</dd>
                        </div>
                    ))}
                </dl>
            </div>
            <div className="flex flex-col gap-3 px-4 pb-4 md:w-[180px] md:shrink-0 md:justify-center md:gap-2 md:px-0 md:py-5">
                <p className={`flex items-center gap-2 text-label font-semibold ${available ? 'text-state-success' : 'text-state-soldout'}`}>
                    <img src={available ? puntoDisponible : puntoAgotado} alt="" width={10} height={10} className="size-2.5" />
                    {available ? 'Disponible' : 'Agotado'}
                </p>
                {!available && <p className="text-body-sm text-text-secondary">Sin unidades disponibles ahora mismo</p>}
                <div className="flex gap-2 md:flex-col">
                    {available
                        ? <Button onClick={onAdd} disabled={addDisabled || !onAdd} className="h-12 min-w-0 flex-[3] px-2 whitespace-nowrap md:h-11 md:w-full md:flex-none md:px-4">{addLabel}</Button>
                        : <Button disabled className="h-12 min-w-0 flex-[3] px-2 whitespace-nowrap md:h-11 md:w-full md:flex-none md:px-4">No disponible</Button>}
                    <Link to={href} className={buttonClasses('secondary', 'h-12 min-w-0 flex-[2] px-2 md:h-11 md:w-full md:flex-none md:px-4')}>Ver ficha</Link>
                </div>
            </div>
        </article>
    )
}
