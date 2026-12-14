import { Link } from 'react-router-dom'

const STEPS = [
    'Pide una invitación a tu docente.',
    'Inicia sesión con tu cuenta invitada.',
    'Pregunta, responde y marca la solución.',
]

const RULES = [
    'Respeto ante todo: critica la idea, no a la persona.',
    'Nada de insultos ni provocaciones.',
    'Títulos claros y buena ortografía.',
    'Otro asunto, otra pregunta: no te desvíes.',
    'Nada ilegal, ni datos personales o ajenos, ni spam.',
]

export default function ForumSidebar() {
    return (
        <aside aria-label="Participación y normas del foro" className="flex flex-col gap-6">
            <section aria-labelledby="foro-participa" className="flex flex-col gap-4 rounded-lg border border-primary-200 bg-surface-primary p-6">
                <p className="text-overline font-bold tracking-[2px] text-text-brand uppercase">Participa</p>
                <h2 id="foro-participa" className="text-[18px]/[26px] font-semibold text-text-heading lg:text-subtitle">¿Tienes una duda?</h2>
                <p className="text-body-sm text-text-secondary">
                    Leer es libre. Para preguntar, responder o marcar una solución necesitas una cuenta invitada.
                </p>
                <ol className="flex flex-col gap-3">
                    {STEPS.map((step, index) => (
                        <li key={step} className="flex items-center gap-3">
                            <span aria-hidden className="flex size-6 shrink-0 items-center justify-center rounded-full border border-primary-200 bg-surface-default text-body-sm font-semibold text-text-brand">
                                {index + 1}
                            </span>
                            <span className="text-body-sm text-text-primary">{step}</span>
                        </li>
                    ))}
                </ol>
                <Link to="/acceso" className="flex min-h-11 items-center self-start text-label font-semibold text-text-link underline hover:text-action-primary-hover">
                    Acceso por invitación →
                </Link>
            </section>
            <section aria-labelledby="foro-normas" className="flex flex-col gap-3 rounded-lg border border-border-default bg-surface-default p-6">
                <h2 id="foro-normas" className="text-[18px]/[26px] font-semibold text-text-heading lg:text-subtitle">Normas del foro</h2>
                <ul className="flex flex-col gap-3">
                    {RULES.map(rule => (
                        <li key={rule} className="flex gap-2.5 text-body-sm">
                            <span aria-hidden className="text-text-brand">•</span>
                            <span className="text-text-primary">{rule}</span>
                        </li>
                    ))}
                </ul>
            </section>
        </aside>
    )
}
