import { Link } from 'react-router-dom'

export interface Crumb {
    label: string
    to?: string
}

export default function Breadcrumb({ items }: { items: Crumb[] }) {
    return (
        <nav aria-label="Ruta de navegación">
            <ol className="flex flex-wrap items-center gap-x-2 text-body-sm text-text-secondary">
                {items.map((item, index) => (
                    <li key={`${item.label}-${index}`} className="flex min-h-11 items-center gap-2">
                        {index > 0 && <span aria-hidden>›</span>}
                        {item.to
                            ? <Link to={item.to} className="flex min-h-11 items-center text-text-link underline hover:text-action-primary-hover">{item.label}</Link>
                            : <span aria-current="page" className="font-semibold text-text-primary">{item.label}</span>}
                    </li>
                ))}
            </ol>
        </nav>
    )
}
