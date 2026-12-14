import { useId, useState } from 'react'
import Button from '../../../components/ui/Button'
import ListState from '../../../components/ui/ListState'
import InvitationList from '../components/InvitationList'
import InvitationModal from '../components/InvitationModal'
import InvitationDeleteModal from '../components/InvitationDeleteModal'
import { useInvitations } from '../hooks/useInvitations'
import type { Invitation, InvitationPayload } from '../types/invitation'

function InvitationsPage() {
    const titleId = useId()
    const { invitations, loading, error, loadedAt, reload, saveInvitation, deleteInvitation } = useInvitations()
    const [modalOpen, setModalOpen] = useState(false)
    const [selectedInvitation, setSelectedInvitation] = useState<Invitation | null>(null)
    const [invitationToDelete, setInvitationToDelete] = useState<Invitation | null>(null)
    const [notice, setNotice] = useState('')
    const [createdCode, setCreatedCode] = useState('')

    function openModal(invitation: Invitation | null) {
        setNotice('')
        setCreatedCode('')
        setSelectedInvitation(invitation)
        setModalOpen(true)
    }

    async function handleSave(payload: InvitationPayload) {
        const code = await saveInvitation(selectedInvitation?.id ?? null, payload)
        setModalOpen(false)
        setCreatedCode(code ?? '')
        setNotice(selectedInvitation ? 'Invitación actualizada.' : 'Invitación creada. Entrega este código a la persona invitada: no se volverá a mostrar.')
    }

    async function handleDelete(invitation: Invitation) {
        await deleteInvitation(invitation.id)
        setCreatedCode('')
        setNotice('Invitación eliminada.')
    }

    return (
        <section aria-labelledby={titleId} className="flex flex-col gap-6">
            <div>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex flex-col gap-1">
                        <h2 id={titleId} className="text-h3 font-semibold text-text-heading">Invitaciones</h2>
                        <p className="text-body-sm text-text-secondary">Acceso por invitación: cada persona recibe el rol que le asigna quien la invita.</p>
                    </div>
                    <Button onClick={() => openModal(null)} disabled={loading} className="w-full shrink-0 sm:w-auto">Nueva invitación</Button>
                </div>
                <div aria-live="polite">
                    {notice && <div className="mt-4 flex flex-col gap-1 rounded-md border-l-4 border-state-success bg-state-success-surface px-4 py-3 text-body-sm text-text-primary">
                        <p>{notice}</p>
                        {createdCode && <p>Código de invitación: <strong className="font-mono text-subtitle font-bold tracking-wider text-text-heading select-all">{createdCode}</strong></p>}
                    </div>}
                </div>
            </div>
            {loading ? <ListState state="loading" loadingText="Cargando invitaciones…" />
                : error ? <ListState state="error" title="No se pudieron cargar las invitaciones" onAction={() => void reload()} />
                    : invitations.length === 0 ? <ListState state="empty" title="Todavía no hay invitaciones"
                        message="Crea una invitación para dar acceso a profesorado o alumnado colaborador."
                        actionLabel="Nueva invitación" onAction={() => openModal(null)} />
                        : <InvitationList invitations={invitations} now={loadedAt}
                            onEdit={(id) => {
                                const invitation = invitations.find((item) => item.id === id)
                                if (invitation) openModal(invitation)
                            }}
                            onDelete={(id) => {
                                const invitation = invitations.find((item) => item.id === id)
                                if (invitation) {
                                    setNotice('')
                                    setCreatedCode('')
                                    setInvitationToDelete(invitation)
                                }
                            }} />}
            {modalOpen && <InvitationModal invitation={selectedInvitation} onSave={handleSave}
                onClose={() => setModalOpen(false)} />}
            {invitationToDelete && <InvitationDeleteModal invitation={invitationToDelete}
                onConfirm={() => handleDelete(invitationToDelete)}
                onClose={() => setInvitationToDelete(null)} />}
        </section>
    )
}

export default InvitationsPage
