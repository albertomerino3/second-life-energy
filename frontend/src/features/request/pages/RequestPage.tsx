import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../../../components/ui/Button'
import { buttonClasses } from '../../../components/ui/buttonClasses'
import RequestDialog from '../components/RequestDialog'
import RequestLineCard from '../components/RequestLineCard'
import RequestSummary from '../components/RequestSummary'
import { useRequestArticles } from '../hooks/useRequestArticles'
import { useRequestLines } from '../hooks/useRequestLines'
import { clearRequestLines, maxQuantity, removeRequestLine } from '../services/requestStore'
import type { RequestLine } from '../types/request'

export default function RequestPage() {
    const lines = useRequestLines()
    const articles = useRequestArticles()
    const [dialogOpen, setDialogOpen] = useState(false)
    const [announcement, setAnnouncement] = useState('')
    const headingRef = useRef<HTMLHeadingElement>(null)
    const isEmpty = lines.length === 0
    const canConfirm = lines.every(line => maxQuantity(line.type, line.stock) > 0)

    const remove = (line: RequestLine) => {
        removeRequestLine(line.articleId)
        setAnnouncement(`${line.name} se ha eliminado de tu solicitud.`)
        headingRef.current?.focus()
    }

    const clear = () => {
        clearRequestLines()
        setAnnouncement('Se ha vaciado tu solicitud.')
        headingRef.current?.focus()
    }

    return (
        <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 pt-8 pb-12 lg:px-16 lg:pt-12">
            <header className="flex flex-col gap-4">
                <h1 ref={headingRef} tabIndex={-1} className="text-[1.625rem] leading-[2.125rem] font-bold text-text-heading outline-none lg:text-h2">Mi solicitud</h1>
                <p className="text-body text-text-secondary">
                    {isEmpty
                        ? 'Aquí aparecerán los kits y componentes que añadas desde el catálogo.'
                        : 'Revisa los kits y componentes que has elegido y ajusta las cantidades antes de confirmar.'}
                </p>
            </header>

            {isEmpty ? (
                <section aria-labelledby="solicitud-vacia" className="flex flex-col items-center gap-4 rounded-2xl border border-border-default bg-surface-default px-5 py-10 text-center lg:px-12 lg:py-16">
                    <h2 id="solicitud-vacia" className="text-h3 font-semibold text-text-heading">Tu solicitud está vacía</h2>
                    <p className="text-body text-text-secondary">Explora el catálogo y añade los kits y componentes que necesites para tu práctica.</p>
                    <Link to="/catalogo" className={buttonClasses('primary', 'w-full lg:w-auto')}>Explorar el catálogo</Link>
                </section>
            ) : (
                <>
                    <p className="flex items-start gap-2 rounded-md bg-state-info-surface px-3 py-2 text-body-sm font-semibold text-state-info lg:self-start">
                        <span aria-hidden>ⓘ</span>
                        <span className="lg:hidden">Máximo 1 unidad por kit y 10 por componente</span>
                        <span className="hidden lg:inline">Máximo 1 unidad por kit y 10 unidades por componente</span>
                    </p>
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
                        <section aria-labelledby="solicitud-articulos" className="flex min-w-0 flex-1 flex-col gap-4">
                            <h2 id="solicitud-articulos" className="sr-only">Artículos de tu solicitud</h2>
                            <ul className="flex flex-col gap-4">
                                {lines.map(line => (
                                    <li key={line.articleId}>
                                        <RequestLineCard line={line} article={articles.get(line.articleId)} onRemove={remove} />
                                    </li>
                                ))}
                            </ul>
                            <div className="flex justify-end">
                                <Button variant="tertiary" onClick={clear}>Vaciar solicitud</Button>
                            </div>
                        </section>
                        <RequestSummary lines={lines} canConfirm={canConfirm} onConfirm={() => setDialogOpen(true)} />
                    </div>
                </>
            )}

            <p role="status" className="sr-only">{announcement}</p>
            <RequestDialog open={dialogOpen} onClose={() => setDialogOpen(false)} lines={lines} />
        </div>
    )
}
