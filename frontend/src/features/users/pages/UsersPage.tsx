import { useId, useState } from 'react'
import Button from '../../../components/ui/Button'
import ListState from '../../../components/ui/ListState'
import UserList from '../components/UserList'
import UserFormDialog from '../components/UserFormDialog'
import UserDeleteDialog from '../components/UserDeleteDialog'
import { useUsers } from '../hooks/useUsers'
import type { User } from '../types/user'

function UsersPage() {
    const titleId = useId()
    const { users, loading, error, reload, saveUser, deleteUser } = useUsers()
    const [formOpen, setFormOpen] = useState(false)
    const [selectedUser, setSelectedUser] = useState<User | null>(null)
    const [userToDelete, setUserToDelete] = useState<User | null>(null)
    const [notice, setNotice] = useState('')

    function openForm(user: User | null) {
        setNotice('')
        setSelectedUser(user)
        setFormOpen(true)
    }

    return (
        <section aria-labelledby={titleId} className="flex flex-col gap-6">
            <div>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex flex-col gap-1">
                        <h2 id={titleId} className="text-h3 font-semibold text-text-heading">Usuarios</h2>
                        <p className="text-body-sm text-text-secondary">Cuentas de Administración, profesorado y alumnado colaborador.</p>
                    </div>
                    <Button onClick={() => openForm(null)} disabled={loading} className="w-full shrink-0 sm:w-auto">Nuevo usuario</Button>
                </div>
                <div aria-live="polite">
                    {notice && <p className="mt-4 rounded-md border-l-4 border-state-success bg-state-success-surface px-4 py-3 text-body-sm text-text-primary">{notice}</p>}
                </div>
            </div>
            {loading ? <ListState state="loading" loadingText="Cargando usuarios…" />
                : error ? <ListState state="error" title="No se pudieron cargar los usuarios" onAction={() => void reload()} />
                    : users.length === 0 ? <ListState state="empty" title="Todavía no hay usuarios"
                        message="Crea una cuenta o envía una invitación para dar acceso al área restringida."
                        actionLabel="Nuevo usuario" onAction={() => openForm(null)} />
                        : <UserList users={users} onEdit={openForm}
                            onDelete={user => { setNotice(''); setUserToDelete(user) }} />}
            {formOpen && <UserFormDialog user={selectedUser}
                onSave={async payload => {
                    await saveUser(selectedUser?.id ?? null, payload)
                    setNotice(selectedUser ? 'Usuario actualizado.' : 'Usuario creado.')
                }}
                onClose={() => setFormOpen(false)} />}
            {userToDelete && <UserDeleteDialog user={userToDelete}
                onConfirm={async () => {
                    await deleteUser(userToDelete.id)
                    setNotice('Usuario eliminado.')
                }}
                onClose={() => setUserToDelete(null)} />}
        </section>
    )
}

export default UsersPage
