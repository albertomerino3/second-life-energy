import { useId } from 'react'
import { Link } from 'react-router-dom'
import ListState from '../../../components/ui/ListState'
import { buttonClasses } from '../../../components/ui/buttonClasses'
import AvailabilityText from '../../catalog/components/AvailabilityText'
import ListRow from '../../catalog/components/ListRow'
import RowList from '../../catalog/components/RowList'
import { ARTICLE_TYPE_LABELS, RESOURCE_TYPE_LABELS, articlePhoto, placeholderPhoto } from '../../catalog/services/catalogService'
import HomeHero from '../components/HomeHero'
import NewsColumn from '../components/NewsColumn'
import QuestionCard from '../components/QuestionCard'
import RowsSkeleton from '../components/RowsSkeleton'
import ShortcutCard from '../components/ShortcutCard'
import type { Shortcut } from '../components/ShortcutCard'
import { useHomeData } from '../hooks/useHomeData'
import { DIFFICULTY_LABELS } from '../services/homeService'
import fotoKit from '../../../assets/foto-kit.png'
import fotoRecurso from '../../../assets/foto-recurso.png'
import fotoSimuladores from '../../../assets/foto-simuladores.png'
import fotoForo from '../../../assets/foto-foro.png'

function plural(count: number, one: string, many: string) {
    return `${count} ${count === 1 ? one : many}`
}

export default function HomePage() {
    const { data, status, reload } = useHomeData()
    const shortcutsId = useId()
    const communityId = useId()

    const countText = (value: (ready: NonNullable<typeof data>) => string) =>
        status === 'loading' ? 'Cargando…' : data ? value(data) : null

    const shortcuts: Shortcut[] = [
        { to: '/catalogo', photo: fotoKit, title: 'Catálogo', linkText: 'Explorar catálogo', description: 'Kits y componentes recuperados, con ficha y disponibilidad.', count: countText(ready => plural(ready.articles.length, 'artículo', 'artículos')) },
        { to: '/biblioteca', photo: fotoRecurso, title: 'Biblioteca', linkText: 'Ver biblioteca', description: 'Guías, vídeos, ejercicios y cuestionarios para cada práctica.', count: countText(ready => plural(ready.resources.length, 'recurso', 'recursos')) },
        { to: '/simuladores', photo: fotoSimuladores, title: 'Simuladores', linkText: 'Probar un simulador', description: 'Prueba circuitos en el navegador antes de montarlos.', count: countText(ready => plural(ready.simulations.length, 'simulación', 'simulaciones')) },
        { to: '/foro', photo: fotoForo, title: 'Foro', linkText: 'Ir al foro', description: 'Lee dudas resueltas. Participa con una cuenta invitada.', count: countText(ready => plural(ready.questions.length, 'conversación', 'conversaciones')) },
    ]

    const errorState = <ListState state="error" title="No se pudieron cargar las novedades" message="Comprueba la conexión e inténtalo de nuevo." onAction={reload} />
    const articles = data?.articles.slice(0, 4) ?? []
    const resources = data?.resources.slice(0, 4) ?? []
    const questions = data?.questions.slice(0, 3) ?? []

    return (
        <>
            <HomeHero />

            <section aria-labelledby={shortcutsId} className="bg-surface-default">
                <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 py-12 lg:gap-10 lg:px-16 lg:py-20">
                    <div className="flex flex-col gap-2">
                        <h2 id={shortcutsId} className="text-[1.625rem] leading-[2.125rem] font-bold text-text-heading lg:text-h2">¿Por dónde quieres empezar?</h2>
                        <p className="text-body text-text-secondary">Todo se puede consultar sin cuenta. Solo necesitas invitación para participar en el foro.</p>
                    </div>
                    <ul aria-busy={status === 'loading'} className="grid gap-3 lg:grid-cols-4 lg:gap-6">
                        {shortcuts.map(shortcut => <li key={shortcut.to}><ShortcutCard {...shortcut} /></li>)}
                    </ul>
                </div>
            </section>

            <div className="bg-bg-page">
                <div className="mx-auto flex max-w-[1280px] flex-col gap-10 px-4 py-12 lg:flex-row lg:items-start lg:gap-8 lg:px-16 lg:py-20">
                    <NewsColumn title="Recién llegados al catálogo" to="/catalogo" linkLabel="Ver catálogo">
                        {status === 'loading' && <RowsSkeleton label="Cargando artículos…" />}
                        {status === 'error' && errorState}
                        {status === 'ready' && (articles.length === 0
                            ? <ListState state="empty" title="Catálogo vacío" message="Todavía no hay artículos publicados en el catálogo." />
                            : (
                                <RowList>
                                    {articles.map(article => (
                                        <ListRow key={article.id} to={`/catalogo/${article.id}`} title={article.name}
                                            detail={`${ARTICLE_TYPE_LABELS[article.type]} · ${article.category.name}`}
                                            photo={articlePhoto(article)} fallbackPhoto={placeholderPhoto(article.type)}
                                            status={<AvailabilityText available={article.stock > 0} />} />
                                    ))}
                                </RowList>
                            ))}
                    </NewsColumn>
                    <NewsColumn title="Nuevos en la biblioteca" to="/biblioteca" linkLabel="Ver biblioteca">
                        {status === 'loading' && <RowsSkeleton label="Cargando recursos…" />}
                        {status === 'error' && errorState}
                        {status === 'ready' && (resources.length === 0
                            ? <ListState state="empty" title="Biblioteca vacía" message="Todavía no hay recursos publicados en la biblioteca." />
                            : (
                                <RowList>
                                    {resources.map(resource => {
                                        const external = resource.type === 'link'
                                        return (
                                            <ListRow key={resource.id} to={external ? resource.url : `/biblioteca/${resource.id}`} external={external}
                                                title={resource.title} photo={fotoRecurso} arrow
                                                detail={[RESOURCE_TYPE_LABELS[resource.type] ?? resource.type, DIFFICULTY_LABELS[resource.difficulty], resource.topic].filter(Boolean).join(' · ')} />
                                        )
                                    })}
                                </RowList>
                            ))}
                    </NewsColumn>
                </div>
            </div>

            <section aria-labelledby={communityId} className="bg-surface-default">
                <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 py-12 lg:gap-10 lg:px-16 lg:py-20">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                        <div className="flex flex-col gap-2">
                            <p className="text-overline font-bold tracking-[2px] text-text-brand uppercase">Foro</p>
                            <h2 id={communityId} className="text-[1.625rem] leading-[2.125rem] font-bold text-text-heading lg:text-h2">Preguntas de la comunidad</h2>
                            <p className="text-body text-text-secondary">Lectura pública. Para preguntar o responder necesitas una cuenta invitada.</p>
                        </div>
                        <Link to="/foro" className={buttonClasses('secondary', 'hidden shrink-0 lg:inline-flex')}>Ir al foro</Link>
                    </div>
                    {status === 'loading' && (
                        <div aria-busy="true" className="grid gap-3 lg:grid-cols-3 lg:gap-6">
                            <p aria-live="polite" className="sr-only">Cargando preguntas…</p>
                            {[0, 1, 2].map(item => <div key={item} className="h-40 rounded-[16px] border border-border-default bg-surface-muted" />)}
                        </div>
                    )}
                    {status === 'error' && <ListState state="error" title="No se pudieron cargar las preguntas" message="Comprueba la conexión e inténtalo de nuevo." onAction={reload} />}
                    {status === 'ready' && (questions.length === 0
                        ? <ListState state="empty" title="Todavía no hay preguntas" message="Las preguntas de la comunidad aparecerán aquí cuando se publiquen en el foro." />
                        : (
                            <ul className="grid gap-3 lg:grid-cols-3 lg:gap-6">
                                {questions.map(question => (
                                    <li key={question.id}><QuestionCard question={question} answers={data?.answerCounts.get(question.id) ?? 0} /></li>
                                ))}
                            </ul>
                        ))}
                    <Link to="/foro" className={buttonClasses('secondary', 'w-full lg:hidden')}>Ir al foro</Link>
                </div>
            </section>
        </>
    )
}
