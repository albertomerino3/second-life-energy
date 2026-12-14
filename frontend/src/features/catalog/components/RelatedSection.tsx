import { useId } from 'react'
import type { ReactNode } from 'react'
import RowList from './RowList'

interface RelatedSectionProps {
    title: string
    children: ReactNode
    empty?: string
    isEmpty?: boolean
}

export default function RelatedSection({ title, children, empty, isEmpty = false }: RelatedSectionProps) {
    const id = useId()
    return (
        <section aria-labelledby={id} className="flex flex-col gap-4">
            <h2 id={id} className="text-subtitle font-semibold text-text-heading lg:text-h3">{title}</h2>
            {isEmpty
                ? <p className="rounded-[16px] border border-border-default bg-surface-default px-4 py-4 text-body text-text-secondary lg:px-6">{empty}</p>
                : <RowList>{children}</RowList>}
        </section>
    )
}
