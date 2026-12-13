export function fieldControlClasses(hasError = false, className = '') {
    const state = hasError
        ? 'border-2 border-state-error'
        : 'border border-border-input focus:border-2 focus:border-state-focus focus:shadow-[0_0_0_3px_var(--color-secondary-200)]'
    return `w-full rounded-md bg-surface-default px-3 text-body text-text-primary outline-none placeholder:text-text-secondary disabled:border disabled:border-border-default disabled:bg-state-disabled-bg disabled:text-text-secondary ${state} ${className}`.trim()
}
