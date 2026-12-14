import { Link } from 'react-router-dom'
import logoSimbolo32 from '../../assets/logo-simbolo-32.svg'

interface FooterProps {
    onOpenPrivacy: () => void
}

const groups = [
    { title: 'Participa', links: [{ to: '/mi-solicitud', label: 'Mi solicitud' }, { to: '/acceso', label: 'Acceso por invitación' }] },
    { title: 'Proyecto', links: [{ to: '/#sobre-el-proyecto', label: 'Sobre el proyecto' }, { to: '/contacto', label: 'Formulario de contacto' }] },
]

export default function Footer({ onOpenPrivacy }: FooterProps) {
    return (
        <footer className="border-t border-primary-200 bg-surface-primary">
            <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-4 pt-7 pb-3 lg:gap-6 lg:px-16 lg:pt-10 lg:pb-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:justify-between">
                    <div className="flex flex-col gap-2">
                        <p className="flex items-center gap-2 text-body font-bold text-text-primary">
                            <img src={logoSimbolo32} alt="" width={32} height={32} className="size-8" />
                            <span>Second Life <span className="text-text-brand">Energy</span></span>
                        </p>
                        <p className="text-body-sm text-text-secondary">Kits para Prácticas Eléctricas Sostenibles</p>
                        <p className="text-body-sm text-text-secondary">Consulta pública sin cuenta · Participación por invitación</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4 lg:flex lg:gap-[72px]">
                        {groups.map(group => (
                            <nav key={group.title} aria-label={group.title} className="flex flex-col gap-1">
                                <h2 className="text-overline font-bold tracking-[2px] text-text-secondary uppercase">{group.title}</h2>
                                <ul>
                                    {group.links.map(link => (
                                        <li key={link.to}>
                                            <Link to={link.to} className="flex min-h-8 items-center text-body-sm text-text-primary hover:text-text-link hover:underline lg:min-h-7">{link.label}</Link>
                                        </li>
                                    ))}
                                </ul>
                            </nav>
                        ))}
                    </div>
                </div>
                <div className="flex flex-col gap-3 border-t border-primary-200 pt-4 lg:flex-row lg:items-center lg:justify-between">
                    <p className="text-caption text-text-secondary">© 2026 Second Life Energy · IES La Guancha e IES El Rincón · Demostración educativa: sin compras, pagos ni datos reales.</p>
                    <ul className="flex gap-4 text-caption">
                        <li><Link to="/accesibilidad" className="text-text-link underline">Accesibilidad</Link></li>
                        <li><button type="button" onClick={onOpenPrivacy} className="text-text-link underline">Privacidad</button></li>
                    </ul>
                </div>
            </div>
        </footer>
    )
}
