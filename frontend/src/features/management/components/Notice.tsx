import type { ReactNode } from 'react'

interface NoticeProps {
    tone: 'warning' | 'info'
    children: ReactNode
    icon?: boolean
}

export default function Notice({ tone, children, icon = true }: NoticeProps) {
    const warning = tone === 'warning'
    return (
        <div className={`flex items-start gap-3 rounded-md border-l-4 px-4 py-3 ${warning ? 'border-state-warning bg-state-warning-surface' : 'border-state-info bg-state-info-surface'}`}>
            {icon && (
                <span aria-hidden className={`text-label font-semibold ${warning ? 'text-state-on-warning' : 'text-state-info'}`}>
                    {warning ? '◆' : 'i'}
                </span>
            )}
            <p className="min-w-0 flex-1 py-0.5 text-body-sm text-text-primary">{children}</p>
        </div>
    )
}
