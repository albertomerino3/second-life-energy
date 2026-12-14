export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'destructive' | 'danger'

const base = 'inline-flex h-11 items-center justify-center gap-2 rounded-md text-label font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-state-focus disabled:cursor-not-allowed'

const variants: Record<ButtonVariant, string> = {
    primary: 'bg-action-primary px-4 text-text-inverse hover:bg-action-primary-hover active:bg-action-primary-active active:shadow-[inset_0_2px_0_0_var(--color-action-pressed-ring)] disabled:bg-state-disabled-bg disabled:text-state-disabled-text disabled:shadow-none',
    secondary: 'border border-action-secondary bg-surface-default px-4 text-text-link hover:bg-action-ghost-active active:border-2 active:border-action-secondary-active active:bg-action-ghost-active active:text-action-secondary-active disabled:border-transparent disabled:bg-state-disabled-bg disabled:text-state-disabled-text',
    tertiary: 'px-1 text-text-link hover:text-action-primary-hover active:bg-action-ghost-active active:text-action-secondary-active disabled:bg-transparent disabled:text-state-disabled-text',
    destructive: 'bg-state-error px-4 text-text-inverse hover:bg-state-error-hover active:bg-state-error-active active:shadow-[inset_0_2px_0_0_var(--color-state-error-surface)] disabled:bg-state-disabled-bg disabled:text-state-disabled-text disabled:shadow-none',
    danger: '',
}
variants.danger = variants.destructive

export function buttonClasses(variant: ButtonVariant = 'primary', className = '') {
    return `${base} ${variants[variant]} ${className}`.trim()
}
