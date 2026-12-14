import { useRef, useState } from 'react'
import Button from '../../../components/ui/Button'
import Dialog from '../../../components/ui/Dialog'
import type { Simulation } from '../types/simulation'

export default function SimulationDeleteDialog({ simulation, onConfirm, onClose }: {
    simulation: Simulation
    onConfirm: () => Promise<void>
    onClose: () => void
}) {
    const submitting = useRef(false)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')

    async function confirm() {
        if (submitting.current) return
        submitting.current = true
        setBusy(true)
        setError('')
        try {
            await onConfirm()
            onClose()
        } catch {
            setError('No se pudo eliminar la simulación. Comprueba que no esté en uso e inténtalo de nuevo.')
            submitting.current = false
            setBusy(false)
        }
    }

    return <Dialog open title="Eliminar simulación" onClose={() => { if (!busy) onClose() }}
        footer={<>
            <Button variant="secondary" disabled={busy} onClick={onClose}>Cancelar</Button>
            <Button variant="destructive" disabled={busy} onClick={() => void confirm()}>{busy ? 'Eliminando…' : 'Eliminar'}</Button>
        </>}>
        <div aria-busy={busy} className="flex flex-col gap-4">
            <p className="text-body text-text-primary">¿Quieres eliminar <strong className="font-semibold [overflow-wrap:anywhere]">{simulation.title}</strong>? Esta acción no se puede deshacer.</p>
            {error && <p role="alert" className="rounded-md border-l-4 border-state-error bg-state-error-surface px-4 py-3 text-body-sm text-text-primary">
                <span aria-hidden="true">⚠ </span>{error}
            </p>}
        </div>
    </Dialog>
}
