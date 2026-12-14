import { useCallback, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useSession } from '../../hooks/useSession'
import { clearSession } from '../../services/session'
import { useRequestLines } from '../../features/request/hooks/useRequestLines'
import LoginDialog from '../../features/access/components/LoginDialog'
import ActivateAccountDialog from '../../features/access/components/ActivateAccountDialog'
import PrivacyDialog from '../../features/contact/components/PrivacyDialog'
import Header from './Header'
import Footer from './Footer'
import type { LayoutContext } from './layoutContext'

type OpenDialog = 'login' | 'activate' | 'privacy' | null

export default function PublicLayout() {
    const session = useSession()
    const lines = useRequestLines()
    const { pathname, hash } = useLocation()
    const [dialog, setDialog] = useState<OpenDialog>(null)

    useEffect(() => {
        if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
        else window.scrollTo(0, 0)
    }, [pathname, hash])

    const openLogin = useCallback(() => setDialog('login'), [])
    const openActivate = useCallback(() => setDialog('activate'), [])
    const openPrivacy = useCallback(() => setDialog('privacy'), [])
    const close = useCallback(() => setDialog(null), [])
    const context: LayoutContext = { openLogin, openActivate, openPrivacy }

    return (
        <div className="flex min-h-screen flex-col bg-bg-page">
            <Header session={session} requestCount={lines.length} onLogin={openLogin} onLogout={clearSession} />
            <main id="contenido" tabIndex={-1} className="flex-1 outline-none">
                <Outlet context={context} />
            </main>
            <Footer onOpenPrivacy={openPrivacy} />
            <LoginDialog open={dialog === 'login'} onClose={close} onActivate={openActivate} />
            <ActivateAccountDialog open={dialog === 'activate'} onClose={close} onLogin={openLogin} />
            <PrivacyDialog open={dialog === 'privacy'} onClose={close} />
        </div>
    )
}
