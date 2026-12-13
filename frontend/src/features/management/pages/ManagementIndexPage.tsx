import { Navigate } from 'react-router-dom'
import { useSession } from '../../../hooks/useSession'
import { HOME_BY_ROLE } from '../services/access'

export default function ManagementIndexPage() {
    const session = useSession()
    if (!session) return null
    return <Navigate to={HOME_BY_ROLE[session.role ?? 'student']} replace />
}
