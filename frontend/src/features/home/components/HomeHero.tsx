import { useId, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../../../components/ui/Button'
import { FREQUENT_SEARCHES } from '../services/homeService'
import fotoKit from '../../../assets/foto-kit.png'

export default function HomeHero() {
    const navigate = useNavigate()
    const [query, setQuery] = useState('')
    const inputId = useId()
    const titleId = useId()

    return (
        <section id="sobre-el-proyecto" aria-labelledby={titleId} className="scroll-mt-[60px] bg-bg-page xl:scroll-mt-20">
            <div className="mx-auto flex max-w-[1280px] flex-col gap-5 px-4 pt-8 pb-10 lg:flex-row lg:items-center lg:gap-16 lg:px-16 lg:py-[72px]">
                <div className="flex min-w-0 flex-1 flex-col gap-5 lg:gap-6">
                    <p className="text-overline font-bold tracking-[2px] text-text-brand uppercase">Componentes recuperados · Kits educativos</p>
                    <h1 id={titleId} className="text-[1.625rem] leading-[2.125rem] font-bold text-text-heading lg:text-h1">Kits y recursos educativos a tu alcance</h1>
                    <p className="text-body text-text-secondary">
                        Transforma componentes recuperados en nuevas formas de aprender. Busca un kit, una pieza o una guía para empezar.
                    </p>
                    <form role="search" className="flex flex-col gap-5 lg:relative lg:block" onSubmit={event => {
                        event.preventDefault()
                        const text = query.trim()
                        navigate(text ? `/catalogo?q=${encodeURIComponent(text)}` : '/catalogo')
                    }}>
                        <label htmlFor={inputId} className="sr-only">Buscar en el catálogo</label>
                        <div className="flex items-center gap-3 rounded-lg border border-border-input bg-surface-default px-4 py-3 focus-within:border-state-focus focus-within:shadow-[0_0_0_3px_var(--color-secondary-200)] lg:h-[62px] lg:py-2 lg:pr-[100px] lg:pl-5">
                            <span aria-hidden className="text-subtitle font-semibold text-text-secondary">⌕</span>
                            <input
                                id={inputId}
                                type="search"
                                value={query}
                                onChange={event => setQuery(event.target.value)}
                                placeholder="Busca kits, componentes o guías…"
                                className="h-7 min-w-0 flex-1 bg-transparent text-body text-text-primary outline-none placeholder:text-text-secondary"
                            />
                        </div>
                        <Button type="submit" className="w-full lg:absolute lg:top-[9px] lg:right-2 lg:w-20">Buscar</Button>
                    </form>
                    <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
                        <p id={`${inputId}-frecuentes`} className="text-body-sm text-text-secondary">Búsquedas frecuentes:</p>
                        <ul aria-labelledby={`${inputId}-frecuentes`} className="flex flex-wrap gap-2">
                            {FREQUENT_SEARCHES.map(term => (
                                <li key={term}>
                                    <Link to={`/catalogo?q=${encodeURIComponent(term)}`}
                                        className="relative flex rounded-full border border-border-default bg-surface-default px-3.5 py-1.5 text-body-sm text-text-primary after:absolute after:inset-x-0 after:inset-y-[-5px] after:content-[''] hover:border-action-secondary hover:text-text-link">
                                        {term}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
                <img src={fotoKit} alt="" className="h-[200px] w-full rounded-[16px] object-cover lg:h-[380px] lg:w-[500px] lg:shrink-0 lg:rounded-xl" />
            </div>
        </section>
    )
}
