import chevronIzquierda from '../../../assets/icono-chevron-izquierda.svg'
import chevronDerecha from '../../../assets/icono-chevron-derecha.svg'

interface PaginationProps {
    page: number
    totalPages: number
    onChange: (page: number) => void
}

const stepClasses = 'flex h-11 min-w-11 items-center justify-center rounded-md border px-3'

export default function Pagination({ page, totalPages, onChange }: PaginationProps) {
    const pages = Array.from({ length: totalPages }, (_, index) => index + 1)
    const stepState = (enabled: boolean) => enabled
        ? 'border-border-input bg-surface-default hover:bg-action-ghost-active'
        : 'cursor-not-allowed border-border-default bg-state-disabled-bg'

    return (
        <nav aria-label="Paginación de la biblioteca" className="flex flex-wrap items-center gap-3 lg:gap-6">
            <ul className="flex items-center gap-3 lg:gap-2">
                <li>
                    <button type="button" aria-label="Página anterior" disabled={page <= 1} onClick={() => onChange(page - 1)} className={`${stepClasses} ${stepState(page > 1)}`}>
                        <img src={chevronIzquierda} alt="" width={18} height={18} className="size-[18px]" />
                    </button>
                </li>
                {pages.map(number => (
                    <li key={number}>
                        <button type="button" aria-label={`Página ${number}`} aria-current={number === page ? 'page' : undefined} onClick={() => onChange(number)}
                            className={`flex size-11 items-center justify-center rounded-md text-body ${number === page ? 'bg-action-primary text-text-inverse' : 'border border-border-input bg-surface-default text-text-primary hover:bg-action-ghost-active'}`}>
                            {number}
                        </button>
                    </li>
                ))}
                <li>
                    <button type="button" aria-label="Página siguiente" disabled={page >= totalPages} onClick={() => onChange(page + 1)} className={`${stepClasses} ${stepState(page < totalPages)}`}>
                        <img src={chevronDerecha} alt="" width={18} height={18} className="size-[18px]" />
                    </button>
                </li>
            </ul>
            <p className="text-body-sm text-text-secondary lg:text-body">Página {page} de {totalPages}</p>
        </nav>
    )
}
