import { useLayout } from '../../../components/layout/layoutContext'
import fotoKit from '../../../assets/foto-kit.png'
import InvitationCodeForm from '../components/InvitationCodeForm'
import { setPendingInvitation } from '../services/invitationAccess'
import type { ValidInvitation } from '../services/invitationAccess'

const rules = [
    'Tu rol viene asignado en la invitación: no lo eliges tú.',
    'Al profesorado lo invita Administración; al alumnado, su docente.',
    'Cada invitación es personal, de un solo uso y caduca.',
    'No hay registro abierto: sin invitación puedes consultar, pero no participar.',
]

export default function AccessPage() {
    const { openLogin, openActivate } = useLayout()

    const activate = (invitation: ValidInvitation) => {
        setPendingInvitation(invitation)
        openActivate()
    }

    return (
        <div className="mx-auto flex max-w-[1280px] flex-col gap-5 px-4 pt-8 pb-10 lg:flex-row lg:items-center lg:gap-16 lg:px-16 lg:py-[72px]">
            <div className="flex min-w-0 flex-1 flex-col gap-5 lg:gap-6">
                <h1 className="text-[2rem] leading-10 font-bold text-text-heading lg:text-h1">Acceso por invitación</h1>
                <p className="text-body text-text-secondary">Introduce el código de invitación que has recibido para activar tu cuenta y participar en el foro o en la revisión de kits.</p>
                <section aria-label="Activar invitación" className="rounded-lg border border-border-default bg-surface-default p-5 lg:p-6">
                    <InvitationCodeForm id="acceso-codigo" onValid={activate} />
                </section>
                <p className="text-body-sm text-text-secondary">
                    ¿Ya tienes cuenta?{' '}
                    <button type="button" onClick={openLogin} className="inline-flex min-h-11 items-center text-label font-semibold text-text-link underline underline-offset-4 hover:text-action-primary-hover">
                        Iniciar sesión
                    </button>
                </p>
                <section aria-labelledby="acceso-reglas" className="flex flex-col gap-2">
                    <h2 id="acceso-reglas" className="text-body-sm font-semibold text-text-primary">Cómo funciona la invitación</h2>
                    <ul className="flex flex-col gap-2 text-body-sm text-text-secondary">
                        {rules.map(rule => (
                            <li key={rule} className="flex gap-1.5">
                                <span aria-hidden="true">•</span>
                                <span>{rule}</span>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>
            <img src={fotoKit} alt="" className="mt-1 h-[200px] w-full rounded-xl object-cover lg:mt-0 lg:h-[400px] lg:w-[500px] lg:shrink-0" />
        </div>
    )
}
