import { useEffect, useId, useRef, useState } from 'react'
import Button from '../../../components/ui/Button'
import { FilterCheckbox, FilterGroup } from '../../../components/ui/FilterGroup'
import { fieldControlClasses } from '../../../components/ui/fieldClasses'
import type { CatalogFilters } from '../hooks/useCatalogFilters'

interface SearchFieldProps {
    value: string
    onChange: (value: string) => void
}

function SearchField({ value, onChange }: SearchFieldProps) {
    const id = useId()
    const [draft, setDraft] = useState(value)
    const [synced, setSynced] = useState(value)
    const timer = useRef<number | undefined>(undefined)
    const latestChange = useRef(onChange)

    if (value !== synced) {
        setSynced(value)
        if (value !== draft) setDraft(value)
    }

    useEffect(() => { latestChange.current = onChange })
    useEffect(() => () => window.clearTimeout(timer.current), [])

    function change(next: string) {
        setDraft(next)
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => latestChange.current(next), 300)
    }

    return (
        <form role="search" onSubmit={event => {
            event.preventDefault()
            window.clearTimeout(timer.current)
            onChange(draft)
        }}>
            <label htmlFor={id} className="sr-only">Buscar en el catálogo</label>
            <div className="relative">
                <span aria-hidden className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-subtitle font-semibold text-text-secondary">⌕</span>
                <input
                    id={id}
                    type="search"
                    value={draft}
                    onChange={event => change(event.target.value)}
                    placeholder="Buscar por artículo o categoría"
                    className={fieldControlClasses(false, 'h-12 pl-9')}
                />
            </div>
        </form>
    )
}

interface FilterPanelProps {
    filters: CatalogFilters
    showClear?: boolean
}

export default function FilterPanel({ filters, showClear = true }: FilterPanelProps) {
    return (
        <div className="flex flex-col">
            <SearchField value={filters.query} onChange={filters.setQuery} />
            <FilterGroup title="Tipo" className="mt-4">
                {filters.typeOptions.map(option => (
                    <FilterCheckbox key={option.value} label={option.label} count={option.count} checked={option.checked}
                        onChange={checked => filters.toggle('tipo', [option.value], checked)} />
                ))}
            </FilterGroup>
            <FilterGroup title="Disponibilidad">
                {filters.availabilityOptions.map(option => (
                    <FilterCheckbox key={option.value} label={option.label} count={option.count} checked={option.checked}
                        onChange={checked => filters.toggle('disponibilidad', [option.value], checked)} />
                ))}
            </FilterGroup>
            <FilterGroup title="Categoría">
                {filters.categoryGroups.map(group => (
                    <div key={group.id} className="flex flex-col">
                        <FilterCheckbox label={group.name} count={group.count} checked={group.checked}
                            onChange={checked => filters.toggle('categoria', group.ids, checked)} />
                        <div className="flex flex-col pl-8">
                            {group.children.map(child => (
                                <FilterCheckbox key={child.value} label={child.label} count={child.count} checked={child.checked}
                                    onChange={checked => filters.toggle('categoria', [child.value], checked)} />
                            ))}
                        </div>
                    </div>
                ))}
            </FilterGroup>
            {showClear && <Button variant="secondary" onClick={filters.clear} className="w-full">Limpiar filtros</Button>}
        </div>
    )
}
