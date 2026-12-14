import { FilterCheckbox, FilterGroup } from '../../../components/ui/FilterGroup'
import { fieldControlClasses } from '../../../components/ui/fieldClasses'

export interface CategoryOption {
    id: number
    name: string
    count: number
}

interface ForumFiltersProps {
    idPrefix: string
    search: string
    onSearch: (value: string) => void
    categories: CategoryOption[]
    selectedCategories: string[]
    onToggleCategory: (id: string, checked: boolean) => void
    statusCounts: Record<'solved' | 'open', number>
    selectedStatuses: string[]
    onToggleStatus: (status: string, checked: boolean) => void
}

const STATUS_LABELS = { solved: 'Con solución', open: 'Abiertas' } as const

export default function ForumFilters({ idPrefix, search, onSearch, categories, selectedCategories, onToggleCategory, statusCounts, selectedStatuses, onToggleStatus }: ForumFiltersProps) {
    return (
        <div className="flex flex-col">
            <label htmlFor={`${idPrefix}-buscar`} className="sr-only">Buscar en el foro</label>
            <div className="relative">
                <span aria-hidden className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-subtitle font-semibold text-text-secondary">⌕</span>
                <input
                    id={`${idPrefix}-buscar`}
                    type="search"
                    value={search}
                    onChange={event => onSearch(event.target.value)}
                    placeholder="Buscar por pregunta o categoría"
                    className={fieldControlClasses(false, 'h-12 pl-9')}
                />
            </div>
            <FilterGroup title="Categoría" className="mt-4">
                {categories.map(category => (
                    <FilterCheckbox
                        key={category.id}
                        name="categoria"
                        value={String(category.id)}
                        label={category.name}
                        count={category.count}
                        checked={selectedCategories.includes(String(category.id))}
                        onChange={checked => onToggleCategory(String(category.id), checked)}
                    />
                ))}
            </FilterGroup>
            <FilterGroup title="Estado">
                {(['solved', 'open'] as const).map(status => (
                    <FilterCheckbox
                        key={status}
                        name="estado"
                        value={status}
                        label={STATUS_LABELS[status]}
                        count={statusCounts[status]}
                        checked={selectedStatuses.includes(status)}
                        onChange={checked => onToggleStatus(status, checked)}
                    />
                ))}
            </FilterGroup>
        </div>
    )
}
