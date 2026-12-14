import { Link } from 'react-router-dom'
import logoSimbolo from '../../assets/logo-simbolo.svg'

interface BrandProps {
    size?: 'md' | 'sm'
    section?: string
}

export default function Brand({ size = 'md', section }: BrandProps) {
    return (
        <Link to="/" className="flex shrink-0 items-center gap-3" aria-label="Second Life Energy, ir al inicio">
            <img src={logoSimbolo} alt="" width={48} height={48} className="size-12" />
            <span className="flex flex-col">
                <span className={`font-bold whitespace-nowrap text-text-primary ${size === 'md' ? 'text-subtitle' : 'text-[1.125rem] leading-[1.625rem]'}`}>
                    Second Life <span className="text-text-brand">Energy</span>
                </span>
                {section && <span className="text-[0.8125rem] leading-4 font-semibold text-text-brand underline underline-offset-2">{section}</span>}
            </span>
        </Link>
    )
}
