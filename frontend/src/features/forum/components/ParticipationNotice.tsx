import type { ReactNode } from 'react'
import Button from '../../../components/ui/Button'

interface ParticipationNoticeProps {
    action: string
    onLogin: () => void
    children?: ReactNode
}

export default function ParticipationNotice({ action, onLogin, children }: ParticipationNoticeProps) {
    return (
        <>
            <p className="flex items-center gap-2 rounded-md bg-state-info-surface px-3 py-2 text-body-sm font-semibold text-state-info">
                <span aria-hidden>ⓘ</span>
                <span className="flex-1">Lectura pública · Para {action} necesitas una cuenta invitada con permiso de participación.</span>
            </p>
            <div className="flex flex-wrap gap-3">
                <Button onClick={onLogin}>Inicia sesión para participar</Button>
                {children}
            </div>
        </>
    )
}
