import type { ButtonHTMLAttributes } from 'react'
import { buttonClasses } from './buttonClasses'
import type { ButtonVariant } from './buttonClasses'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant
}

function Button({ variant = 'primary', className = '', type = 'button', children, ...props }: ButtonProps) {
    return (
        <button type={type} className={buttonClasses(variant, className)} {...props}>
            {children}
        </button>
    )
}

export default Button
