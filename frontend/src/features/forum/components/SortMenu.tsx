import { useEffect, useId, useRef, useState } from 'react'
import flechaAbajo from '../../../assets/flecha-abajo.svg'
import flechaArriba from '../../../assets/flecha-arriba.svg'
import type { ForumSort } from '../types/forum'

const OPTIONS: { value: ForumSort; label: string }[] = [
    { value: 'recientes', label: 'Más recientes' },
    { value: 'antiguas', label: 'Menos recientes' },
]

interface SortMenuProps {
    value: ForumSort
    onChange: (value: ForumSort) => void
    className?: string
}

export default function SortMenu({ value, onChange, className = '' }: SortMenuProps) {
    const [open, setOpen] = useState(false)
    const wrapper = useRef<HTMLDivElement>(null)
    const trigger = useRef<HTMLButtonElement>(null)
    const listId = useId()
    const current = OPTIONS.find(option => option.value === value) ?? OPTIONS[0]

    useEffect(() => {
        if (!open) return
        const onPointer = (event: PointerEvent) => {
            if (!wrapper.current?.contains(event.target as Node)) setOpen(false)
        }
        const onKey = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') return
            setOpen(false)
            trigger.current?.focus()
        }
        document.addEventListener('pointerdown', onPointer)
        document.addEventListener('keydown', onKey)
        return () => {
            document.removeEventListener('pointerdown', onPointer)
            document.removeEventListener('keydown', onKey)
        }
    }, [open])

    function choose(next: ForumSort) {
        onChange(next)
        setOpen(false)
        trigger.current?.focus()
    }

    return (
        <div ref={wrapper} className={`relative ${className}`.trim()}>
            <button
                ref={trigger}
                type="button"
                aria-expanded={open}
                aria-controls={listId}
                onClick={() => setOpen(isOpen => !isOpen)}
                className="flex h-14 w-full items-center gap-3 rounded-md border border-border-input bg-surface-default px-3 py-2 text-left hover:bg-surface-muted"
            >
                <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-caption text-text-secondary">Ordenar por</span>
                    <span className="truncate text-body text-text-primary">{current.label}</span>
                </span>
                <img src={open ? flechaArriba : flechaAbajo} alt="" width={24} height={24} className="size-6 shrink-0" />
            </button>
            <ul id={listId} hidden={!open} aria-label="Ordenar por" className="absolute right-0 z-20 mt-2 w-full min-w-60 rounded-md border border-border-input bg-surface-default py-2 shadow-[0_8px_24px_rgba(20,33,41,0.16)]">
                {OPTIONS.map(option => {
                    const selected = option.value === value
                    return (
                        <li key={option.value}>
                            <button
                                type="button"
                                aria-pressed={selected}
                                onClick={() => choose(option.value)}
                                className={`flex h-11 w-full items-center gap-3 px-4 text-left ${selected ? 'bg-surface-primary text-label font-semibold text-text-brand' : 'text-body text-text-primary hover:bg-surface-muted'}`}
                            >
                                <span className="flex-1">{option.label}</span>
                                {selected && <span aria-hidden>✓</span>}
                            </button>
                        </li>
                    )
                })}
            </ul>
        </div>
    )
}
