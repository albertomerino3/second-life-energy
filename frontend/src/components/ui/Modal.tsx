import type { ReactNode } from 'react'
import Button from './Button'
import Dialog from './Dialog'

interface ModalProps {
    title: string
    children: ReactNode
    onClose: () => void
}

function Modal({
    title,
    children,
    onClose,
}: ModalProps) {
    return (
        <Dialog title={title} open onClose={onClose} size="md" footer={<Button variant="secondary" onClick={onClose}>Cerrar</Button>}>
            {children}
        </Dialog>
    )
}
export default Modal
