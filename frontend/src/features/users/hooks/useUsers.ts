import { useCallback, useEffect, useState } from 'react'
import { userService } from '../services/userService'
import type { User, UserPayload } from '../types/user'

export function useUsers() {
    const [users, setUsers] = useState<User[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const load = useCallback(() => userService.getAll()
        .then(data => {
            setUsers(data)
            setError('')
        })
        .catch(() => setError('No se pudieron cargar los usuarios.'))
        .finally(() => setLoading(false)), [])

    useEffect(() => { void load() }, [load])

    const reload = useCallback(() => {
        setLoading(true)
        setError('')
        return load()
    }, [load])

    async function saveUser(id: number | null, payload: UserPayload) {
        if (id === null) await userService.create(payload)
        else await userService.update(id, payload)
        await load()
    }

    async function deleteUser(id: number) {
        await userService.remove(id)
        await load()
    }

    return { users, loading, error, reload, saveUser, deleteUser }
}
