import { useEffect, useId, useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'

interface DialogProps {
    title: string
    open: boolean
    onClose: () => void
    children: ReactNode
    footer?: ReactNode
    description?: ReactNode
    titleAddon?: ReactNode
    size?: 'sm' | 'md' | 'lg'
}

const widths = {
    sm: 'max-w-[440px]',
    md: 'max-w-[560px]',
    lg: 'max-w-[720px]',
}

export default function Dialog({ title, open, onClose, children, footer, description, titleAddon, size = 'sm' }: DialogProps) {
    const ref = useRef<HTMLDialogElement>(null)
    const titleId = useId()

    useEffect(() => {
        const dialog = ref.current
        if (!dialog) return
        if (open && !dialog.open) dialog.showModal()
        if (!open && dialog.open) dialog.close()
    }, [open])

    useLayoutEffect(() => {
        const dialog = ref.current
        return () => { if (dialog?.open) dialog.close() }
    }, [])

    return (
        <dialog
            ref={ref}
            aria-labelledby={titleId}
            onCancel={event => { event.preventDefault(); onClose() }}
            onClick={event => { if (event.target === event.currentTarget) onClose() }}
            className={`m-auto w-[calc(100%-2rem)] ${widths[size]} max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-xl bg-surface-default p-5 text-text-primary shadow-[0_8px_32px_rgba(38,48,90,0.18)] backdrop:bg-black/50 sm:p-8`}
        >
            {open && <div className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-3">
                        <h2 id={titleId} className="text-h3 font-semibold text-text-heading">{title}</h2>
                        {titleAddon}
                    </div>
                    <button type="button" onClick={onClose} aria-label="Cerrar" className="-mt-2 -mr-2 flex size-11 shrink-0 items-center justify-center rounded-md text-subtitle text-text-primary hover:bg-surface-muted">
                        ✕
                    </button>
                </div>
                {description && <div className="text-body text-text-secondary">{description}</div>}
                {children}
                {footer && <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">{footer}</div>}
            </div>}
        </dialog>
    )
}
