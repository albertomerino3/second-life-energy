import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import iconoError from '../../../assets/icono-error.svg'
import type { RequestContact, RequestLine } from '../types/request'

interface ReviewStepProps {
    lines: RequestLine[]
    contact: RequestContact
    sending: boolean
    error: string
    onEdit: () => void
    onConfirm: () => void
}

function units(value: number) {
    return `${value} ${value === 1 ? 'ud.' : 'uds.'}`
}

export default function ReviewStep({ lines, contact, sending, error, onEdit, onConfirm }: ReviewStepProps) {
    const total = lines.reduce((sum, line) => sum + line.quantity, 0)
    const contactSummary = [contact.contactName, contact.contactEmail, contact.notes].map(value => value.trim()).filter(Boolean).join(' · ')

    return (
        <div aria-busy={sending} className="flex flex-col gap-6">
            <Badge variant="simulacion" className="self-start" />
            <section aria-labelledby="revision-materiales">
                <h3 id="revision-materiales" className="sr-only">Materiales solicitados</h3>
                <ul className="flex flex-col rounded-md border border-border-default text-body-sm text-text-primary">
                    {lines.map(line => (
                        <li key={line.articleId} className="flex items-start justify-between gap-4 border-b border-border-default px-4 py-3 last:border-b-0">
                            <span>{line.name}</span>
                            <span className="shrink-0 font-semibold">{units(line.quantity)}</span>
                        </li>
                    ))}
                </ul>
            </section>
            <section aria-labelledby="revision-contacto" className="flex flex-col gap-1 text-body-sm">
                <h3 id="revision-contacto" className="font-semibold text-text-secondary uppercase">Datos de contacto</h3>
                <p className="text-text-primary">{contactSummary}</p>
            </section>
            <p className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-body-sm text-text-secondary">Total</span>
                <span className="text-subtitle font-semibold text-text-primary">{units(total)}</span>
            </p>
            <p className="flex items-center gap-3 rounded-md border-l-4 border-action-secondary bg-state-info-surface p-4 text-body-sm text-text-primary">
                <span aria-hidden className="flex size-5 shrink-0 items-center justify-center rounded-full bg-action-primary text-caption text-text-inverse">i</span>
                No hay pagos, envíos ni pedidos reales. Nadie recibe ni tramita esta solicitud.
            </p>
            {error && (
                <div role="alert" className="flex items-start gap-3 rounded-md border-l-4 border-state-error bg-state-error-surface p-4 text-body-sm text-text-primary">
                    <img src={iconoError} alt="" width={20} height={20} className="size-5 shrink-0" />
                    <p><strong className="font-semibold">No se ha podido confirmar la solicitud.</strong> {error} Inténtalo de nuevo.</p>
                </div>
            )}
            <p aria-live="polite" className="sr-only">{sending ? 'Enviando la solicitud…' : ''}</p>
            <div className="flex flex-col gap-2 sm:flex-row sm:justify-end sm:gap-3">
                <Button variant="secondary" onClick={onEdit} disabled={sending} className="w-full sm:w-auto">Editar datos</Button>
                <Button onClick={onConfirm} disabled={sending || lines.length === 0} className="w-full sm:w-auto">
                    {sending ? 'Enviando…' : 'Confirmar solicitud'}
                </Button>
            </div>
        </div>
    )
}
