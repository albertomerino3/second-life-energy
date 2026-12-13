import { useNavigate } from 'react-router-dom'
import Button from '../../../components/ui/Button'
import Dialog from '../../../components/ui/Dialog'

interface MessageSentDialogProps {
    open: boolean
    reference: string
    onClose: () => void
    onNewMessage: () => void
}

export default function MessageSentDialog({ open, reference, onClose, onNewMessage }: MessageSentDialogProps) {
    const navigate = useNavigate()
    return (
        <Dialog title="Mensaje enviado con éxito" open={open} onClose={onClose} size="md">
            <div className="flex flex-col items-center gap-6 text-center">
                <span aria-hidden="true" className="flex size-14 items-center justify-center rounded-full bg-state-success-surface text-h3 font-semibold text-state-success">✓</span>
                <div className="flex w-full flex-col gap-1 rounded-md border border-border-default bg-bg-page p-4">
                    <p className="text-body-sm font-semibold text-text-secondary uppercase">Referencia ficticia</p>
                    <p className="text-h3 font-semibold text-text-primary">{reference}</p>
                </div>
                <p className="text-body-sm text-text-secondary">Nadie recibirá este mensaje: es una demostración sin backend y no se envía ningún correo real. Tus datos no se guardan.</p>
                <div className="flex w-full flex-col gap-2 sm:flex-row sm:justify-center sm:gap-3">
                    <Button onClick={() => { onClose(); navigate('/') }} className="w-full sm:w-auto">Volver al inicio</Button>
                    <Button variant="secondary" onClick={onNewMessage} className="w-full sm:w-auto">Escribir otro mensaje</Button>
                </div>
            </div>
        </Dialog>
    )
}
