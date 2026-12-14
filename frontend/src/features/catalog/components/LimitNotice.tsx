import type { ReactNode } from 'react'

interface LimitNoticeProps {
    children: ReactNode
    className?: string
}

export default function LimitNotice({ children, className = '' }: LimitNoticeProps) {
    return (
        <p className={`flex items-center gap-2 rounded-md bg-state-info-surface px-3 py-2 text-body-sm font-semibold text-state-info ${className}`.trim()}>
            <span aria-hidden className="shrink-0">ⓘ</span>
            <span>{children}</span>
        </p>
    )
}
