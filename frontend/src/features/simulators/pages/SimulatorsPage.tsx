import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Dialog from '../../../components/ui/Dialog'
import ListState from '../../../components/ui/ListState'
import type { SimulationPlatform } from '../../simulations/types/simulation'
import ConditionsDialog from '../components/ConditionsDialog'
import SimulatorCard from '../components/SimulatorCard'
import SimulatorFilters from '../components/SimulatorFilters'
import { useSimulators } from '../hooks/useSimulators'
import { PLATFORMS } from '../services/simulatorService'
import type { Simulator } from '../types/simulator'

function normalize(text: string) {
    return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
}

function isPlatform(value: string): value is SimulationPlatform {
    return (PLATFORMS as string[]).includes(value)
}

function matches(simulator: Simulator, query: string) {
    if (!query) return true
    const text = [simulator.title, simulator.description, simulator.objectives, simulator.materials, ...simulator.articles.map(article => article.name)].join(' ')
    return normalize(text).includes(query)
}

export default function SimulatorsPage() {
    const { simulators, status, reload } = useSimulators()
    const [searchParams, setSearchParams] = useSearchParams()
    const [filtersOpen, setFiltersOpen] = useState(false)
    const [conditionsOpen, setConditionsOpen] = useState(false)

    const query = searchParams.get('q') ?? ''
    const platforms = searchParams.getAll('plataforma').filter(isPlatform)
    const searched = simulators.filter(simulator => matches(simulator, normalize(query)))
    const results = platforms.length > 0 ? searched.filter(simulator => platforms.includes(simulator.platform)) : searched
    const counts: Record<SimulationPlatform, number> = {
        wokwi: searched.filter(simulator => simulator.platform === 'wokwi').length,
        falstad: searched.filter(simulator => simulator.platform === 'falstad').length,
    }

    const applyFilters = (nextQuery: string, nextPlatforms: SimulationPlatform[]) => {
        const params = new URLSearchParams()
        if (nextQuery) params.set('q', nextQuery)
        nextPlatforms.forEach(platform => params.append('plataforma', platform))
        setSearchParams(params, { replace: true })
    }

    const clearFilters = () => applyFilters('', [])

    const filters = (
        <SimulatorFilters
            query={query}
            platforms={platforms}
            counts={counts}
            onQueryChange={value => applyFilters(value, platforms)}
            onPlatformChange={(platform, checked) => applyFilters(query, checked ? [...platforms, platform] : platforms.filter(item => item !== platform))}
            onClear={clearFilters}
        />
    )

    return (
        <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 pt-8 pb-12 lg:gap-8 lg:px-16 lg:pt-12 lg:pb-16">
            <header className="flex flex-col gap-6 lg:gap-4">
                <h1 className="text-[1.625rem] leading-[2.125rem] font-bold text-text-heading lg:text-h2">Simuladores educativos</h1>
                <p className="text-body text-text-secondary">Prueba tus ideas antes de conectar. Sin instalaciones, directamente en tu navegador.</p>
            </header>

            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
                <aside aria-label="Filtros de simuladores" className="hidden lg:block lg:w-[264px] lg:shrink-0">
                    {filters}
                </aside>
                <button type="button" onClick={() => setFiltersOpen(true)} aria-haspopup="dialog"
                    className="flex h-14 w-full items-center justify-center rounded-md border-2 border-action-secondary bg-surface-default text-label font-semibold text-action-secondary hover:bg-action-ghost-active lg:hidden">
                    Filtros
                </button>

                <section aria-label="Listado de simuladores" className="flex min-w-0 flex-1 flex-col gap-6">
                    <p aria-live="polite" className="min-h-5 text-body-sm font-semibold text-text-secondary">
                        {status === 'ready' && `${results.length} ${results.length === 1 ? 'simulación' : 'simulaciones'}`}
                    </p>
                    <div className="flex items-start gap-2 rounded-md bg-state-info-surface px-3 py-2 text-body-sm font-semibold text-state-info">
                        <span aria-hidden>ⓘ</span>
                        <div className="flex flex-col gap-1">
                            <p>Los simuladores se abren en la web oficial de Wokwi o de Falstad (CircuitJS1), en una pestaña nueva: no se incrustan en esta página. No hace falta instalar nada ni tener el hardware.</p>
                            <p>
                                Condiciones de uso revisadas el 13/12/2026 ·{' '}
                                <button type="button" onClick={() => setConditionsOpen(true)} aria-haspopup="dialog" className="text-left text-text-link underline underline-offset-2 hover:text-action-primary-hover">
                                    Ver condiciones
                                </button>
                            </p>
                        </div>
                    </div>

                    {status === 'loading' && <ListState state="loading" loadingText="Cargando simuladores…" />}
                    {status === 'error' && <ListState state="error" title="No se pudieron cargar los simuladores" onAction={reload} />}
                    {status === 'ready' && simulators.length === 0 && (
                        <ListState state="empty" title="Todavía no hay simuladores" message="Cuando el profesorado publique simulaciones aparecerán aquí." />
                    )}
                    {status === 'ready' && simulators.length > 0 && results.length === 0 && (
                        <ListState state="empty" title="Ningún simulador coincide con los filtros" message="Prueba con otras palabras o limpia los filtros." actionLabel="Limpiar filtros" onAction={clearFilters} />
                    )}
                    {status === 'ready' && results.length > 0 && (
                        <ul className="flex flex-col gap-6">
                            {results.map(simulator => (
                                <li key={simulator.id}><SimulatorCard simulator={simulator} /></li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>

            <Dialog title="Filtros" open={filtersOpen} onClose={() => setFiltersOpen(false)}>
                {filters}
            </Dialog>
            <ConditionsDialog open={conditionsOpen} onClose={() => setConditionsOpen(false)} />
        </div>
    )
}
