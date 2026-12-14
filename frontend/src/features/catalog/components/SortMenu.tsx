import { useEffect, useId, useRef, useState } from 'react'
import flechaAbajo from '../../../assets/flecha-abajo.svg'
import { SORT_LABELS } from '../services/catalogService'
import type { CatalogSort } from '../types/catalog'

interface SortMenuProps {
    value: CatalogSort
    onChange: (value: CatalogSort) => void
    className?: string
}

const OPTIONS = Object.keys(SORT_LABELS) as CatalogSort[]

export default function SortMenu({ value, onChange, className = '' }: SortMenuProps) {
    const [open, setOpen] = useState(false)
    const buttonRef = useRef<HTMLButtonElement>(null)
    const containerRef = useRef<HTMLDivElement>(null)
    const listId = useId()

    useEffect(() => {
        if (!open) return
        function closeOutside(event: PointerEvent) {
            if (!containerRef.current?.contains(event.target as Node)) setOpen(false)
        }
        document.addEventListener('pointerdown', closeOutside)
        return () => document.removeEventListener('pointerdown', closeOutside)
    }, [open])

    function choose(option: CatalogSort) {
        onChange(option)
        setOpen(false)
        buttonRef.current?.focus()
    }

    return (
        <div
            ref={containerRef}
            className={`relative ${className}`.trim()}
            onKeyDown={event => {
                if (event.key !== 'Escape' || !open) return
                event.stopPropagation()
                setOpen(false)
                buttonRef.current?.focus()
            }}
            onBlur={event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}
        >
            <button
                ref={buttonRef}
                type="button"
                aria-expanded={open}
                aria-controls={listId}
                onClick={() => setOpen(current => !current)}
                className="flex h-14 w-full items-center gap-3 rounded-md border border-border-input bg-surface-default px-3 py-2 text-left hover:bg-surface-muted"
            >
                <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-caption text-text-secondary">Ordenar por</span>
                    <span className="truncate text-body text-text-primary">{SORT_LABELS[value]}</span>
                </span>
                <img src={flechaAbajo} alt="" width={24} height={24} className={`size-6 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
            <ul id={listId} hidden={!open} aria-label="Ordenar por" className="absolute top-full right-0 z-20 mt-1 flex w-full min-w-[200px] flex-col overflow-hidden rounded-md border border-border-input bg-surface-default py-2 shadow-[0_8px_24px_rgba(20,33,41,0.16)]">
                {OPTIONS.map(option => {
                    const selected = option === value
                    return (
                        <li key={option}>
                            <button
                                type="button"
                                aria-pressed={selected}
                                onClick={() => choose(option)}
                                className={`flex h-11 w-full items-center gap-3 px-4 text-left ${selected ? 'bg-surface-primary text-label font-semibold text-text-brand' : 'text-body text-text-primary hover:bg-surface-muted'}`}
                            >
                                <span className="flex-1">{SORT_LABELS[option]}</span>
                                {selected && <span aria-hidden className="font-semibold">✓</span>}
                            </button>
                        </li>
                    )
                })}
            </ul>
        </div>
    )
}
