import { useId, useState } from 'react'
import Button from '../../../components/ui/Button'
import ListState from '../../../components/ui/ListState'
import SimulationList from '../components/SimulationList'
import SimulationFormDialog from '../components/SimulationFormDialog'
import SimulationDeleteDialog from '../components/SimulationDeleteDialog'
import { useSimulations } from '../hooks/useSimulations'
import type { Simulation } from '../types/simulation'

function SimulationsPage() {
    const titleId = useId()
    const { simulations, loading, error, reload, saveSimulation, deleteSimulation } = useSimulations()
    const [formOpen, setFormOpen] = useState(false)
    const [selectedSimulation, setSelectedSimulation] = useState<Simulation | null>(null)
    const [simulationToDelete, setSimulationToDelete] = useState<Simulation | null>(null)
    const [notice, setNotice] = useState('')

    function openForm(simulation: Simulation | null) {
        setNotice('')
        setSelectedSimulation(simulation)
        setFormOpen(true)
    }

    return (
        <section aria-labelledby={titleId} className="flex flex-col gap-6">
            <div>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex flex-col gap-1">
                        <h2 id={titleId} className="text-h3 font-semibold text-text-heading">Simulaciones</h2>
                        <p className="text-body-sm text-text-secondary">Circuitos en Falstad y Wokwi que se muestran en la sección Simuladores.</p>
                    </div>
                    <Button onClick={() => openForm(null)} disabled={loading} className="w-full shrink-0 sm:w-auto">Nueva simulación</Button>
                </div>
                <div aria-live="polite">
                    {notice && <p className="mt-4 rounded-md border-l-4 border-state-success bg-state-success-surface px-4 py-3 text-body-sm text-text-primary">{notice}</p>}
                </div>
            </div>
            {loading ? <ListState state="loading" loadingText="Cargando simulaciones…" />
                : error ? <ListState state="error" title="No se pudieron cargar las simulaciones" onAction={() => void reload()} />
                    : simulations.length === 0 ? <ListState state="empty" title="Todavía no hay simulaciones"
                        message="Añade la primera simulación para que aparezca en la sección Simuladores."
                        actionLabel="Nueva simulación" onAction={() => openForm(null)} />
                        : <SimulationList simulations={simulations} onEdit={openForm}
                            onDelete={simulation => { setNotice(''); setSimulationToDelete(simulation) }} />}
            {formOpen && <SimulationFormDialog simulation={selectedSimulation}
                onSave={async payload => {
                    await saveSimulation(selectedSimulation?.id ?? null, payload)
                    setNotice(selectedSimulation ? 'Simulación actualizada.' : 'Simulación creada.')
                }}
                onClose={() => setFormOpen(false)} />}
            {simulationToDelete && <SimulationDeleteDialog simulation={simulationToDelete}
                onConfirm={async () => {
                    await deleteSimulation(simulationToDelete.id)
                    setNotice('Simulación eliminada.')
                }}
                onClose={() => setSimulationToDelete(null)} />}
        </section>
    )
}

export default SimulationsPage
