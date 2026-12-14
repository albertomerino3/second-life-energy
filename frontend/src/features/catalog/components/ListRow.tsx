import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import FallbackImage from './FallbackImage'

interface ListRowProps {
    to: string
    title: string
    detail: string
    photo: string
    fallbackPhoto?: string
    status?: ReactNode
    arrow?: boolean
    external?: boolean
}

export default function ListRow({ to, title, detail, photo, fallbackPhoto, status, arrow = false, external = false }: ListRowProps) {
    const classes = 'group flex items-center gap-3 py-3.5 lg:gap-4 lg:py-4'
    const content = (
        <>
            <FallbackImage src={photo} fallback={fallbackPhoto} className="size-14 shrink-0 rounded-md bg-surface-muted object-cover lg:size-16" />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-label font-semibold text-text-primary group-hover:text-text-link group-hover:underline">{title}</span>
                <span className="text-body-sm text-text-secondary">{detail}</span>
                {status && <span className="text-body-sm lg:hidden">{status}</span>}
            </span>
            {status && <span className="hidden shrink-0 text-body-sm lg:block">{status}</span>}
            {(arrow || external) && <span aria-hidden className="shrink-0 text-label font-semibold text-text-link underline">{external ? '↗' : '→'}</span>}
        </>
    )
    return (
        <li className="border-b border-border-default last:border-b-0">
            {external
                ? <a href={to} target="_blank" rel="noreferrer" className={classes}>{content}<span className="sr-only">(se abre en una pestaña nueva)</span></a>
                : <Link to={to} className={classes}>{content}</Link>}
        </li>
    )
}
