import { useEffect, useId, useRef, useState } from 'react'
import Button from '../../../components/ui/Button'
import { FilterCheckbox, FilterGroup } from '../../../components/ui/FilterGroup'
import { fieldControlClasses } from '../../../components/ui/fieldClasses'
import type { FilterKey, FilterOption } from '../types/library'

export interface FilterSection {
    key: FilterKey
    title: string
    options: FilterOption[]
    selected: string[]
    defaultOpen?: boolean
}

interface LibraryFiltersProps {
    search: string
    sections: FilterSection[]
    onSearch: (value: string) => void
    onToggle: (key: FilterKey, value: string, checked: boolean) => void
    onClear?: () => void
}

export default function LibraryFilters({ search, sections, onSearch, onToggle, onClear }: LibraryFiltersProps) {
    const searchId = useId()
    const input = useRef<HTMLInputElement>(null)
    const [text, setText] = useState(search)

    useEffect(() => {
        if (document.activeElement !== input.current) setText(search)
    }, [search])

    const change = (value: string) => {
        setText(value)
        onSearch(value)
    }

    return (
        <div className="flex flex-col">
            <div role="search" className="relative mb-4">
                <label htmlFor={searchId} className="sr-only">Buscar en la biblioteca</label>
                <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-subtitle font-semibold text-text-secondary">⌕</span>
                <input ref={input} id={searchId} type="search" value={text} onChange={event => change(event.target.value)}
                    placeholder="Buscar por recurso o tema" autoComplete="off"
                    className={fieldControlClasses(false, 'h-12 pl-9')} />
            </div>
            {sections.map(section => (
                <FilterGroup key={section.key} title={section.title} defaultOpen={section.defaultOpen ?? true}>
                    {section.options.length === 0
                        ? <p className="py-2 text-body-sm text-text-secondary">Sin opciones disponibles.</p>
                        : section.options.map(option => (
                            <FilterCheckbox key={option.value} label={option.label} count={option.count}
                                name={section.key} value={option.value}
                                checked={section.selected.includes(option.value)}
                                onChange={checked => onToggle(section.key, option.value, checked)} />
                        ))}
                </FilterGroup>
            ))}
            {onClear && <Button variant="secondary" onClick={onClear} className="w-full">Limpiar filtros</Button>}
        </div>
    )
}
