import Button from '../../../components/ui/Button'
import Dialog from '../../../components/ui/Dialog'
import { buttonClasses } from '../../../components/ui/buttonClasses'
import ExternalLink from './ExternalLink'

interface ConditionsDialogProps {
    open: boolean
    onClose: () => void
}

const linkClasses = buttonClasses('tertiary', 'w-full sm:w-auto')

export default function ConditionsDialog({ open, onClose }: ConditionsDialogProps) {
    return (
        <Dialog title="Condiciones de uso de los simuladores" open={open} onClose={onClose} size="md">
            <div className="flex flex-col gap-6">
                <div className="text-body-sm text-text-secondary">
                    <ul className="list-inside list-disc">
                        <li>Wokwi (wokwi.com): gratis para uso personal y no comercial, a partir de 13 años. Puedes probar sin cuenta; si guardas un proyecto con el plan gratuito será público, así que no pongas datos personales.</li>
                        <li>Falstad · CircuitJS1 (falstad.com/circuit): gratuito y de código abierto (licencia GPLv2). No pide cuenta.</li>
                        <li>Los dos se abren en su web oficial, en una pestaña nueva. Esta página no guarda nada de lo que hagas allí.</li>
                    </ul>
                    <p>Revisadas el 13/12/2026.</p>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                    <Button onClick={onClose} className="w-full sm:w-auto">Entendido</Button>
                    <ExternalLink href="https://wokwi.com/legal/terms" className={linkClasses}>Términos de Wokwi</ExternalLink>
                    <ExternalLink href="https://github.com/sharpie7/circuitjs1" className={linkClasses}>Código de CircuitJS1</ExternalLink>
                </div>
            </div>
        </Dialog>
    )
}
