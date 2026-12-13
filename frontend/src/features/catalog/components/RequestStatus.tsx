import { Link } from 'react-router-dom'
import type { RequestNotice } from '../types/catalog'

interface RequestStatusProps {
    notice: RequestNotice | null
    className?: string
}

export default function RequestStatus({ notice, className = '' }: RequestStatusProps) {
    const success = notice?.tone === 'success'
    return (
        <div aria-live="polite" aria-atomic="true" className={notice ? className : 'sr-only'}>
            {notice && (
                <p key={notice.id} className={`flex flex-wrap items-center gap-x-2 gap-y-1 rounded-md px-3 py-2 text-body-sm ${success ? 'bg-state-success-surface text-state-success' : 'border border-state-warning bg-state-warning-surface text-state-on-warning'}`}>
                    <span aria-hidden>{success ? '✓' : '⚠'}</span>
                    <span className="font-semibold">{notice.text}</span>
                    <Link to="/mi-solicitud" className="text-text-link underline hover:text-action-primary-hover">Ver mi solicitud</Link>
                </p>
            )}
        </div>
    )
}
