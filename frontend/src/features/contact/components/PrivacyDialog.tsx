import Button from '../../../components/ui/Button'
import Dialog from '../../../components/ui/Dialog'

interface PrivacyDialogProps {
    open: boolean
    onClose: () => void
}

const items = [
    'Responsable: proyecto educativo Second Life Energy (IES La Guancha e IES El Rincón).',
    'Finalidad: responder a tu consulta.',
    'Datos: solo nombre, correo, motivo y mensaje.',
    'En esta demostración no se guarda ni se envía nada.',
    'En la versión real podrás pedir el acceso o el borrado de tus datos.',
]

export default function PrivacyDialog({ open, onClose }: PrivacyDialogProps) {
    return (
        <Dialog title="Información de privacidad" open={open} onClose={onClose} size="md">
            <ul className="flex flex-col text-body-sm text-text-secondary">
                {items.map(item => (
                    <li key={item} className="flex gap-1.5">
                        <span aria-hidden="true">•</span>
                        <span>{item}</span>
                    </li>
                ))}
            </ul>
            <div className="pt-2">
                <Button onClick={onClose} className="w-full sm:w-auto">Entendido</Button>
            </div>
        </Dialog>
    )
}
