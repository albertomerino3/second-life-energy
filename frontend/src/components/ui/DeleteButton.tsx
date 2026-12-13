import type { ButtonHTMLAttributes } from 'react'
import iconoPapelera from '../../assets/icono-papelera.svg'
import iconoPapeleraHover from '../../assets/icono-papelera-hover.svg'

export default function DeleteButton({ children = 'Eliminar', className = '', type = 'button', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button type={type} className={`group inline-flex h-11 items-center justify-center gap-2 rounded-md border border-state-error bg-surface-default px-4 text-label font-semibold text-state-error hover:border-state-error-hover hover:bg-state-error-surface hover:text-state-error-hover disabled:cursor-not-allowed disabled:opacity-60 ${className}`.trim()} {...props}>
            <img src={iconoPapelera} alt="" width={16} height={16} className="size-4 group-hover:hidden" />
            <img src={iconoPapeleraHover} alt="" width={16} height={16} className="hidden size-4 group-hover:block" />
            {children}
        </button>
    )
}
