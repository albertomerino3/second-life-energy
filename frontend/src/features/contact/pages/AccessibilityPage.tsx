import { Link } from 'react-router-dom'
import { buttonClasses } from '../../../components/ui/buttonClasses'

const measures = [
    'Se puede navegar con el teclado y el foco siempre es visible.',
    'Los colores cumplen el contraste AA y los estados no se indican solo con color.',
    'Los formularios tienen etiquetas visibles y mensajes de error que explican cómo corregirlos.',
    'Las imágenes decorativas se ocultan a los lectores de pantalla.',
    'El diseño se adapta desde 390 px y los controles miden al menos 44 px.',
]

export default function AccessibilityPage() {
    return (
        <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 pt-8 pb-12 lg:gap-8 lg:px-16 lg:pt-12 lg:pb-16">
            <header className="flex max-w-[720px] flex-col gap-4">
                <p className="text-overline font-bold tracking-[2px] text-text-brand uppercase">Declaración de accesibilidad</p>
                <h1 className="text-[1.625rem] leading-[2.125rem] font-bold text-text-heading lg:text-h2">Accesibilidad</h1>
                <p className="text-body text-text-secondary">Second Life Energy es una demostración educativa del IES La Guancha y el IES El Rincón. Queremos que cualquier persona pueda consultar el catálogo, la biblioteca y el foro sin barreras. Tomamos como referencia las pautas WCAG 2.2, nivel AA.</p>
            </header>

            <section aria-labelledby="accesibilidad-medidas" className="flex max-w-[720px] flex-col gap-3 rounded-lg border border-border-default bg-surface-default px-5 py-6 lg:p-8">
                <h2 id="accesibilidad-medidas" className="text-subtitle font-semibold text-text-heading lg:text-h3">Qué hemos tenido en cuenta</h2>
                <ul className="flex flex-col gap-2 text-body text-text-primary">
                    {measures.map(measure => (
                        <li key={measure} className="flex gap-2">
                            <span aria-hidden="true" className="text-text-brand">✓</span>
                            <span>{measure}</span>
                        </li>
                    ))}
                </ul>
            </section>

            <section aria-labelledby="accesibilidad-limites" className="flex max-w-[720px] flex-col gap-3">
                <h2 id="accesibilidad-limites" className="text-subtitle font-semibold text-text-heading lg:text-h3">Limitaciones conocidas</h2>
                <p className="text-body text-text-secondary">Al ser una demostración, el formulario de contacto y la activación de cuentas son simulaciones. Algunos recursos enlazan a sitios externos que pueden no cumplir los mismos criterios.</p>
            </section>

            <section aria-labelledby="accesibilidad-contacto" className="flex max-w-[720px] flex-col items-start gap-3">
                <h2 id="accesibilidad-contacto" className="text-subtitle font-semibold text-text-heading lg:text-h3">¿Has encontrado una barrera?</h2>
                <p className="text-body text-text-secondary">Cuéntanos qué página y qué problema has encontrado. Lo revisaremos para mejorar el proyecto.</p>
                <Link to="/contacto" className={buttonClasses('secondary')}>Escribir al equipo</Link>
            </section>
        </div>
    )
}
