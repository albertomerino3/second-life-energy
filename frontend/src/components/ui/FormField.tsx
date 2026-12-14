import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import iconoAlerta from '../../assets/icono-alerta.svg'
import { fieldControlClasses } from './fieldClasses'

interface FieldProps {
    id: string
    label: string
    hint?: string
    error?: string
    children: ReactNode
    className?: string
}

export function Field({ id, label, hint, error, children, className = '' }: FieldProps) {
    return (
        <div className={`flex flex-col gap-2 ${className}`.trim()}>
            <label htmlFor={id} className="text-body-sm font-semibold text-text-primary">{label}</label>
            {children}
            {error
                ? <p id={`${id}-message`} role="alert" className="text-caption text-state-error">⚠ {error}</p>
                : hint && <p id={`${id}-message`} className="text-caption text-text-secondary">{hint}</p>}
        </div>
    )
}

interface ControlProps {
    hasError?: boolean
    describedBy?: string
}

export function TextInput({ hasError = false, describedBy, className = '', ...props }: InputHTMLAttributes<HTMLInputElement> & ControlProps) {
    return (
        <div className="relative w-full">
            <input
                aria-invalid={hasError || undefined}
                aria-describedby={describedBy}
                className={fieldControlClasses(hasError, `h-12 ${hasError ? 'pr-10' : ''} ${className}`)}
                {...props}
            />
            {hasError && <img src={iconoAlerta} alt="" width={20} height={20} className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2" />}
        </div>
    )
}

export function TextArea({ hasError = false, describedBy, className = '', ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & ControlProps) {
    return (
        <textarea
            aria-invalid={hasError || undefined}
            aria-describedby={describedBy}
            className={fieldControlClasses(hasError, `min-h-32 py-3 ${className}`)}
            {...props}
        />
    )
}

export function SelectInput({ hasError = false, describedBy, className = '', children, ...props }: SelectHTMLAttributes<HTMLSelectElement> & ControlProps) {
    return (
        <select
            aria-invalid={hasError || undefined}
            aria-describedby={describedBy}
            className={fieldControlClasses(hasError, `h-12 ${className}`)}
            {...props}
        >
            {children}
        </select>
    )
}
