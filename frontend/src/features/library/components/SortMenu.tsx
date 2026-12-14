import { useEffect, useId, useRef, useState } from 'react'
import flechaAbajo from '../../../assets/flecha-abajo.svg'
import flechaArriba from '../../../assets/flecha-arriba.svg'
import { SORT_OPTIONS } from '../services/libraryService'
import type { SortOrder } from '../types/library'

interface SortMenuProps {
    value: SortOrder
    onChange: (value: SortOrder) => void
    className?: string
}

export default function SortMenu({ value, onChange, className = '' }: SortMenuProps) {
    const [open, setOpen] = useState(false)
    const wrapper = useRef<HTMLDivElement>(null)
    const trigger = useRef<HTMLButtonElement>(null)
    const id = useId()
    const current = SORT_OPTIONS.find(option => option.value === value) ?? SORT_OPTIONS[0]

    useEffect(() => {
        if (!open) return
        const closeOutside = (event: MouseEvent) => {
            if (!wrapper.current?.contains(event.target as Node)) setOpen(false)
        }
        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') return
            setOpen(false)
            trigger.current?.focus()
        }
        document.addEventListener('mousedown', closeOutside)
        document.addEventListener('keydown', closeOnEscape)
        return () => {
            document.removeEventListener('mousedown', closeOutside)
            document.removeEventListener('keydown', closeOnEscape)
        }
    }, [open])

    const choose = (option: SortOrder) => {
        onChange(option)
        setOpen(false)
        trigger.current?.focus()
    }

    return (
        <div ref={wrapper} className={`relative ${className}`.trim()}>
            <button ref={trigger} type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(state => !state)}
                className="flex h-14 w-full items-center gap-3 rounded-md border border-border-input bg-surface-default px-3 py-2 text-left">
                <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-caption text-text-secondary">Ordenar por</span>
                    <span className="truncate text-body text-text-primary">{current.label}</span>
                </span>
                <img src={open ? flechaArriba : flechaAbajo} alt="" width={24} height={24} className="size-6 shrink-0" />
            </button>
            <ul id={id} hidden={!open} aria-label="Opciones de orden"
                className="absolute top-full right-0 z-20 mt-1 w-full min-w-60 overflow-hidden rounded-md border border-border-input bg-surface-default py-2 shadow-[0_8px_24px_rgba(20,33,41,0.16)]">
                {SORT_OPTIONS.map(option => {
                    const selected = option.value === value
                    return (
                        <li key={option.value}>
                            <button type="button" aria-pressed={selected} onClick={() => choose(option.value)}
                                className={`flex h-11 w-full items-center gap-3 px-4 text-left ${selected ? 'bg-surface-primary text-label font-semibold text-text-brand' : 'text-body text-text-primary hover:bg-surface-muted'}`}>
                                <span className="flex-1">{option.label}</span>
                                {selected && <span aria-hidden="true">✓</span>}
                            </button>
                        </li>
                    )
                })}
            </ul>
        </div>
    )
}
