import Button from './Button'
import iconoSinResultados from '../../assets/icono-sin-resultados.svg'
import iconoError from '../../assets/icono-error.svg'

interface ListStateProps {
    state: 'loading' | 'empty' | 'error'
    loadingText?: string
    title?: string
    message?: string
    actionLabel?: string
    onAction?: () => void
}

function PendingCard() {
    return (
        <div className="flex flex-col overflow-hidden rounded-lg border border-border-default bg-surface-default md:flex-row md:items-center md:gap-5 md:pr-5">
            <div className="h-40 w-full shrink-0 bg-surface-muted md:h-[158px] md:w-[300px]" />
            <div className="flex flex-1 flex-col gap-2.5 p-4 md:px-0 md:py-5">
                <div className="h-4 w-52 rounded-sm bg-surface-muted" />
                <div className="h-2.5 w-full max-w-[300px] rounded-sm bg-surface-muted md:max-w-none" />
                <div className="h-2.5 w-60 max-w-full rounded-sm bg-surface-muted" />
                <div className="h-12 w-full rounded-md bg-surface-muted md:hidden" />
            </div>
            <div className="hidden h-11 w-[180px] shrink-0 rounded-md bg-surface-muted md:block" />
        </div>
    )
}

export default function ListState({ state, loadingText = 'Cargando resultados…', title, message, actionLabel, onAction }: ListStateProps) {
    if (state === 'loading') {
        return (
            <div aria-busy="true" className="flex flex-col gap-4">
                <p aria-live="polite" className="text-body-sm text-text-secondary">{loadingText}</p>
                <PendingCard />
                <PendingCard />
            </div>
        )
    }
    const isError = state === 'error'
    return (
        <div role={isError ? 'alert' : 'status'} className="flex flex-col items-center gap-3 rounded-lg border border-border-default bg-surface-default px-4 py-8 text-center md:px-8 md:py-12">
            <span className={`flex size-14 items-center justify-center rounded-[28px] ${isError ? 'bg-state-error-surface' : 'bg-surface-primary'}`}>
                <img src={isError ? iconoError : iconoSinResultados} alt="" width={28} height={28} className="size-7" />
            </span>
            <p className="text-subtitle font-semibold text-text-primary">{title ?? (isError ? 'No se pudo cargar el listado' : 'Sin resultados')}</p>
            <p className="max-w-[480px] text-body text-text-secondary">
                {message ?? (isError
                    ? 'Ha habido un problema al cargar los resultados. Comprueba la conexión e inténtalo de nuevo.'
                    : 'Ningún resultado coincide con la búsqueda o los filtros elegidos. Prueba con otras palabras o limpia los filtros.')}
            </p>
            {onAction && (
                <Button variant={isError ? 'primary' : 'secondary'} onClick={onAction} className="w-full md:w-auto">
                    {actionLabel ?? (isError ? 'Reintentar' : 'Limpiar filtros')}
                </Button>
            )}
        </div>
    )
}
