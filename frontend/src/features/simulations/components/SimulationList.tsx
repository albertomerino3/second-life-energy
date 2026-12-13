import Button from '../../../components/ui/Button'
import DeleteButton from '../../../components/ui/DeleteButton'
import type { Simulation } from '../types/simulation'
import { SIMULATION_PLATFORM_LABELS } from './simulationLabels'

export default function SimulationList({ simulations, onEdit, onDelete }: {
    simulations: Simulation[]
    onEdit: (simulation: Simulation) => void
    onDelete: (simulation: Simulation) => void
}) {
    return <ul aria-label="Simulaciones" className="overflow-hidden rounded-lg border border-border-default bg-surface-default">
        {simulations.map(simulation => <li key={simulation.id}
            className="flex flex-col gap-3 border-t border-border-default px-4 py-4 first:border-t-0 sm:flex-row sm:items-center sm:gap-4 lg:px-6">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
                <h3 className="text-label font-semibold text-text-primary [overflow-wrap:anywhere]">{simulation.title}</h3>
                <p className="text-body-sm text-text-secondary [overflow-wrap:anywhere]">
                    {SIMULATION_PLATFORM_LABELS[simulation.platform] ?? simulation.platform}
                    {' · '}
                    {/^https?:\/\//i.test(simulation.url)
                        ? <a href={simulation.url} target="_blank" rel="noopener noreferrer"
                            className="text-text-link underline hover:text-action-primary-hover">
                            Abrir simulación<span className="sr-only"> {simulation.title} (se abre en otra pestaña)</span><span aria-hidden="true"> ↗</span>
                        </a>
                        : 'Sin enlace válido'}
                </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <Button variant="tertiary" aria-label={`Editar ${simulation.title}`} onClick={() => onEdit(simulation)}>Editar</Button>
                <DeleteButton aria-label={`Eliminar ${simulation.title}`} onClick={() => onDelete(simulation)} />
            </div>
        </li>)}
    </ul>
}
