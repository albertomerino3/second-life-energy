import { Link } from 'react-router-dom'
import { buttonClasses } from '../ui/buttonClasses'

export default function NotFoundPage() {
    return (
        <section className="mx-auto flex max-w-[1280px] flex-col items-start gap-4 px-4 py-16 lg:px-16">
            <p className="text-overline font-bold tracking-[2px] text-text-brand uppercase">Error 404</p>
            <h1 className="text-h2 font-bold text-text-heading lg:text-h1">Página no encontrada</h1>
            <p className="text-body text-text-secondary">La dirección no existe o ha cambiado. Puedes volver al inicio o consultar el catálogo.</p>
            <div className="flex flex-wrap gap-3">
                <Link to="/" className={buttonClasses('primary')}>Ir al inicio</Link>
                <Link to="/catalogo" className={buttonClasses('secondary')}>Ver catálogo</Link>
            </div>
        </section>
    )
}
