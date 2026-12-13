import { Link } from 'react-router-dom'
import { buttonClasses } from '../../../components/ui/buttonClasses'

interface ConfirmationStepProps {
    reference: string
    onNavigate: () => void
}

export default function ConfirmationStep({ reference, onNavigate }: ConfirmationStepProps) {
    return (
        <div className="flex flex-col items-center gap-6 text-center">
            <span aria-hidden className="flex size-14 items-center justify-center rounded-full bg-state-success-surface text-h3 font-semibold text-state-success">✓</span>
            <div className="flex w-full flex-col gap-1 rounded-md border border-border-default bg-bg-page p-4">
                <p className="text-body-sm font-semibold text-text-secondary uppercase">Referencia ficticia</p>
                <p className="text-h3 font-semibold break-all text-text-primary">{reference}</p>
            </div>
            <p className="text-body-sm text-text-secondary">
                Nadie recibirá ni tramitará esta solicitud. Tus datos no se envían a terceros. Esta referencia es ficticia y solo sirve para la demostración.
            </p>
            <div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-3">
                <Link to="/catalogo" onClick={onNavigate} className={buttonClasses('primary', 'w-full sm:w-auto')}>Seguir explorando el catálogo</Link>
                <Link to="/" onClick={onNavigate} className={buttonClasses('tertiary', 'w-full sm:w-auto')}>Volver al inicio</Link>
            </div>
        </div>
    )
}
