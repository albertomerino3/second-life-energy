import { Link } from 'react-router-dom'
import Badge from './Badge'
import type { BadgeVariant } from './Badge'
import { buttonClasses } from './buttonClasses'
import type { CardDetail } from './ProductCard'

interface ResourceCardProps {
    title: string
    href: string
    photo: string
    typeLabel: string
    details: CardDetail[]
    externalUrl?: string
    badgeVariant?: BadgeVariant
    headingLevel?: 'h2' | 'h3'
}

export default function ResourceCard({ title, href, photo, typeLabel, details, externalUrl, badgeVariant = 'tipo', headingLevel = 'h2' }: ResourceCardProps) {
    const Heading = headingLevel
    const actionClasses = buttonClasses('secondary', 'h-12 w-full px-3 md:h-11 md:px-4')
    return (
        <article className="flex flex-col overflow-hidden rounded-lg border border-border-default bg-surface-default md:flex-row md:items-stretch md:gap-5 md:pr-5">
            <Link to={href} tabIndex={-1} aria-hidden className="relative block h-40 w-full shrink-0 bg-surface-muted md:h-auto md:min-h-[182px] md:w-[300px]">
                <img src={photo} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
                <span className="absolute top-2 left-2"><Badge variant={badgeVariant}>{typeLabel}</Badge></span>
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
                <div className="pt-1 md:hidden">
                    {externalUrl
                        ? <a href={externalUrl} target="_blank" rel="noreferrer" className={actionClasses}>Abrir enlace ↗</a>
                        : <Link to={href} className={actionClasses}>Ver recurso</Link>}
                </div>
            </div>
            <div className="hidden md:flex md:w-[180px] md:shrink-0 md:items-center">
                {externalUrl
                    ? <a href={externalUrl} target="_blank" rel="noreferrer" className={actionClasses}>Abrir enlace ↗</a>
                    : <Link to={href} className={actionClasses}>Ver recurso</Link>}
            </div>
        </article>
    )
}
