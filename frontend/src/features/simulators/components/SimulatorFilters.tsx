import { useId } from 'react'
import Button from '../../../components/ui/Button'
import { FilterCheckbox, FilterGroup } from '../../../components/ui/FilterGroup'
import { TextInput } from '../../../components/ui/FormField'
import type { SimulationPlatform } from '../../simulations/types/simulation'
import { PLATFORMS, PLATFORM_FILTER_LABELS } from '../services/simulatorService'

interface SimulatorFiltersProps {
    query: string
    platforms: SimulationPlatform[]
    counts: Record<SimulationPlatform, number>
    onQueryChange: (query: string) => void
    onPlatformChange: (platform: SimulationPlatform, checked: boolean) => void
    onClear: () => void
}

export default function SimulatorFilters({ query, platforms, counts, onQueryChange, onPlatformChange, onClear }: SimulatorFiltersProps) {
    const searchId = useId()

    return (
        <div className="flex flex-col">
            <div role="search" className="relative">
                <label htmlFor={searchId} className="sr-only">Buscar circuito o componente</label>
                <span aria-hidden className="pointer-events-none absolute top-1/2 left-3 z-10 -translate-y-1/2 text-subtitle font-semibold text-text-secondary">⌕</span>
                <TextInput id={searchId} type="search" placeholder="Buscar circuito o componente" value={query} onChange={event => onQueryChange(event.target.value)} className="pl-9" />
            </div>
            <FilterGroup title="Plataforma" className="mt-4">
                {PLATFORMS.map(platform => (
                    <FilterCheckbox
                        key={platform}
                        name="plataforma"
                        value={platform}
                        label={PLATFORM_FILTER_LABELS[platform]}
                        count={counts[platform]}
                        checked={platforms.includes(platform)}
                        onChange={checked => onPlatformChange(platform, checked)}
                    />
                ))}
            </FilterGroup>
            <Button variant="secondary" onClick={onClear} className="w-full">Limpiar filtros</Button>
        </div>
    )
}
