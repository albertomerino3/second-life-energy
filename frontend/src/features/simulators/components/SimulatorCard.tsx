import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Badge from '../../../components/ui/Badge'
import { buttonClasses } from '../../../components/ui/buttonClasses'
import { PLATFORM_LABELS, PLATFORM_PHOTOS, simulatorHost } from '../services/simulatorService'
import type { Simulator } from '../types/simulator'
import ExternalLink from './ExternalLink'

const linkClasses = 'text-text-link underline underline-offset-2 hover:text-action-primary-hover'

function Detail({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div>
            <dt className="inline text-text-secondary">{label}: </dt>
            <dd className="inline text-text-primary">{children}</dd>
        </div>
    )
}

export default function SimulatorCard({ simulator }: { simulator: Simulator }) {
    const platform = PLATFORM_LABELS[simulator.platform]

    return (
        <article className="flex flex-col overflow-hidden rounded-lg border border-border-default bg-surface-default lg:flex-row lg:items-stretch lg:gap-5 lg:pr-5">
            <div className="relative h-40 w-full shrink-0 bg-surface-muted lg:h-auto lg:min-h-[182px] lg:w-[300px]">
                <img src={PLATFORM_PHOTOS[simulator.platform]} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
                <span className="absolute top-2 left-2"><Badge variant="enlace-externo">{platform}</Badge></span>
            </div>
            <div className="flex flex-1 flex-col gap-2 px-4 pt-4 pb-3 lg:justify-center lg:gap-1.5 lg:px-0 lg:py-5">
                <h2 className="text-[1.125rem] leading-[1.625rem] font-bold text-text-heading lg:text-catalog">{simulator.title}</h2>
                <p className="text-body-sm text-text-secondary">{simulator.description}</p>
                <dl className="flex flex-col gap-0.5 text-body-sm">
                    <Detail label="Objetivo">{simulator.objectives}</Detail>
                    <Detail label="Materiales">{simulator.materials}</Detail>
                    {simulator.articles.map(article => (
                        <Detail key={`articulo-${article.id}`} label={article.type === 'kit' ? 'Kit relacionado' : 'Componente relacionado'}>
                            <Link to={`/catalogo/${article.id}`} className={linkClasses}>{article.name}</Link>
                        </Detail>
                    ))}
                    {simulator.resources.map(resource => (
                        <Detail key={`recurso-${resource.id}`} label="Recurso relacionado">
                            <Link to={`/biblioteca/${resource.id}`} className={linkClasses}>{resource.title}</Link>
                        </Detail>
                    ))}
                    <Detail label="Acceso">enlace externo a {simulatorHost(simulator)}</Detail>
                </dl>
            </div>
            <div className="px-4 pb-4 lg:flex lg:w-[180px] lg:shrink-0 lg:items-center lg:p-0">
                <ExternalLink href={simulator.url} className={buttonClasses('primary', 'h-12 w-full px-3 lg:h-11 lg:px-4')}>
                    Abrir en {platform}<span className="sr-only">: {simulator.title}</span>
                </ExternalLink>
            </div>
        </article>
    )
}
