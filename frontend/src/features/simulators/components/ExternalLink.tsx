import type { ReactNode } from 'react'

interface ExternalLinkProps {
    href: string
    className: string
    children: ReactNode
}

export default function ExternalLink({ href, className, children }: ExternalLinkProps) {
    return (
        <a href={href} target="_blank" rel="noreferrer" className={className}>
            <span>
                {children} <span aria-hidden>↗</span>
                <span className="sr-only"> (enlace externo, se abre en una pestaña nueva)</span>
            </span>
        </a>
    )
}
