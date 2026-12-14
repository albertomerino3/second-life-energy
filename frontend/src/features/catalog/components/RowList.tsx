import type { ReactNode } from 'react'

interface RowListProps {
    children: ReactNode
    label?: string
}

export default function RowList({ children, label }: RowListProps) {
    return (
        <ul aria-label={label} className="flex flex-col rounded-[16px] border border-border-default bg-surface-default px-4 py-1 lg:px-6">
            {children}
        </ul>
    )
}
