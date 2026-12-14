import { useEffect, useRef, useState } from 'react'
import Dialog from '../../../components/ui/Dialog'
import { requestService } from '../services/requestService'
import { clearRequestLines } from '../services/requestStore'
import type { RequestContact, RequestLine } from '../types/request'
import ContactStep from './ContactStep'
import ReviewStep from './ReviewStep'
import ConfirmationStep from './ConfirmationStep'

interface RequestDialogProps {
    open: boolean
    onClose: () => void
    lines: RequestLine[]
}

type Step = 'contact' | 'review' | 'done'

const titles: Record<Step, string> = {
    contact: 'Datos de contacto',
    review: 'Revisa tu solicitud',
    done: 'Solicitud simulada confirmada',
}

const emptyContact: RequestContact = { contactName: '', contactEmail: '', notes: '' }

export default function RequestDialog({ open, onClose, lines }: RequestDialogProps) {
    const [step, setStep] = useState<Step>('contact')
    const [contact, setContact] = useState<RequestContact>(emptyContact)
    const [sending, setSending] = useState(false)
    const [sendError, setSendError] = useState('')
    const [reference, setReference] = useState('')
    const stepRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (open) stepRef.current?.focus()
    }, [open, step])

    const close = () => {
        if (sending) return
        if (step === 'done') {
            setContact(emptyContact)
            setReference('')
        }
        setStep('contact')
        setSendError('')
        onClose()
    }

    const confirm = async () => {
        setSending(true)
        setSendError('')
        try {
            const center = contact.notes.trim()
            const created = await requestService.send({
                contactName: contact.contactName.trim(),
                contactEmail: contact.contactEmail.trim(),
                notes: center ? `Centro educativo: ${center}` : '',
            }, lines)
            setReference(created.reference)
            clearRequestLines()
            setStep('done')
        } catch (error) {
            setSendError(error instanceof TypeError
                ? 'No hay conexión con el servidor.'
                : error instanceof Error ? error.message : 'Ha ocurrido un error inesperado.')
        } finally {
            setSending(false)
        }
    }

    return (
        <Dialog title={titles[step]} open={open} onClose={close} size="md">
            <div ref={stepRef} tabIndex={-1} className="outline-none">
                {step === 'contact' && <ContactStep contact={contact} onChange={setContact} onBack={close} onNext={() => setStep('review')} />}
                {step === 'review' && <ReviewStep lines={lines} contact={contact} sending={sending} error={sendError} onEdit={() => { setSendError(''); setStep('contact') }} onConfirm={confirm} />}
                {step === 'done' && <ConfirmationStep reference={reference} onNavigate={close} />}
            </div>
        </Dialog>
    )
}
