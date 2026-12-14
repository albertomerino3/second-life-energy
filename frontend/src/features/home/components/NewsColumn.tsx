import { useId } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { buttonClasses } from '../../../components/ui/buttonClasses'

interface NewsColumnProps {
    title: string
    to: string
    linkLabel: string
    children: ReactNode
}

export default function NewsColumn({ title, to, linkLabel, children }: NewsColumnProps) {
    const id = useId()
    return (
        <section aria-labelledby={id} className="flex min-w-0 flex-1 flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
                <h2 id={id} className="text-subtitle font-semibold text-text-heading lg:text-h3">{title}</h2>
                <Link to={to} className="hidden min-h-11 shrink-0 items-center text-label font-semibold text-text-link underline hover:text-action-primary-hover lg:flex">{linkLabel} →</Link>
            </div>
            {children}
            <Link to={to} className={buttonClasses('secondary', 'w-full lg:hidden')}>{linkLabel}</Link>
        </section>
    )
}
