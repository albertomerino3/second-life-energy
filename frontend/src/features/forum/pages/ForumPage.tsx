import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Button from '../../../components/ui/Button'
import Dialog from '../../../components/ui/Dialog'
import ListState from '../../../components/ui/ListState'
import { buttonClasses } from '../../../components/ui/buttonClasses'
import { useLayout } from '../../../components/layout/layoutContext'
import { useSession } from '../../../hooks/useSession'
import ForumFilters from '../components/ForumFilters'
import ForumSidebar from '../components/ForumSidebar'
import QuestionCard from '../components/QuestionCard'
import SortMenu from '../components/SortMenu'
import { useForum } from '../hooks/useForum'
import { roleOf } from '../services/forumService'
import type { ForumSort, Question } from '../types/forum'

function normalize(value: string) {
    return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
}

export default function ForumPage() {
    const { categories, questions, answerCounts, status, reload } = useForum()
    const session = useSession()
    const { openLogin } = useLayout()
    const [params, setParams] = useSearchParams()
    const [filtersOpen, setFiltersOpen] = useState(false)

    const search = params.get('q') ?? ''
    const selectedCategories = params.getAll('categoria')
    const selectedStatuses = params.getAll('estado')
    const sort: ForumSort = params.get('orden') === 'antiguas' ? 'antiguas' : 'recientes'
    const activeFilters = selectedCategories.length + selectedStatuses.length + (search.trim() ? 1 : 0)

    function update(change: (next: URLSearchParams) => void) {
        setParams(current => {
            const next = new URLSearchParams(current)
            change(next)
            return next
        }, { replace: true })
    }

    function setParam(key: string, value: string | null) {
        update(next => {
            next.delete(key)
            if (value) next.set(key, value)
        })
    }

    function toggle(key: string, value: string, checked: boolean) {
        update(next => {
            const values = next.getAll(key).filter(item => item !== value)
            if (checked) values.push(value)
            next.delete(key)
            values.forEach(item => next.append(key, item))
        })
    }

    function clearFilters() {
        update(next => {
            next.delete('q')
            next.delete('categoria')
            next.delete('estado')
        })
    }

    const term = normalize(search)
    const bySearch = (question: Question) => !term || normalize(`${question.title} ${question.content} ${question.category?.name ?? ''}`).includes(term)
    const byCategory = (question: Question) => selectedCategories.length === 0 || selectedCategories.includes(String(question.categoryId))
    const byStatus = (question: Question) => selectedStatuses.length === 0 || selectedStatuses.includes(question.status)
    const searched = questions.filter(bySearch)
    const forCategories = searched.filter(byStatus)
    const forStatuses = searched.filter(byCategory)
    const direction = sort === 'recientes' ? -1 : 1
    const visible = forStatuses.filter(byStatus).sort((a, b) =>
        direction * (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime() || a.id - b.id))

    const filterProps = {
        search,
        onSearch: (value: string) => setParam('q', value),
        categories: categories.map(category => ({
            id: category.id,
            name: category.name,
            count: forCategories.filter(question => question.categoryId === category.id).length,
        })),
        selectedCategories,
        onToggleCategory: (id: string, checked: boolean) => toggle('categoria', id, checked),
        statusCounts: {
            solved: forStatuses.filter(question => question.status === 'solved').length,
            open: forStatuses.filter(question => question.status === 'open').length,
        },
        selectedStatuses,
        onToggleStatus: (value: string, checked: boolean) => toggle('estado', value, checked),
    }

    return (
        <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 pt-8 pb-12 lg:gap-8 lg:px-16 lg:pt-12 lg:pb-16">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:gap-4">
                <div className="flex flex-1 flex-col gap-6 lg:gap-4">
                    <h1 className="text-[28px]/[34px] font-bold text-text-heading lg:text-h2">Foro</h1>
                    <p className="text-body text-text-secondary">
                        Conocimiento que se construye en común. Lee preguntas, comparte dudas y aprende de las soluciones del aula.
                    </p>
                </div>
                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={() => setFiltersOpen(true)}
                        className="flex h-14 min-w-0 flex-1 items-center justify-center rounded-md border-2 border-action-secondary bg-surface-default px-4 text-label font-semibold text-action-secondary hover:bg-action-ghost-active lg:hidden"
                    >
                        {activeFilters > 0 ? `Filtros (${activeFilters})` : 'Filtros'}
                    </button>
                    <SortMenu
                        value={sort}
                        onChange={value => setParam('orden', value === 'antiguas' ? value : null)}
                        className="min-w-0 flex-1 lg:w-60 lg:flex-none"
                    />
                </div>
            </div>

            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
                <div className="hidden lg:flex lg:w-[264px] lg:shrink-0 lg:flex-col">
                    <ForumFilters idPrefix="foro" {...filterProps} />
                    <Button variant="secondary" className="w-full" onClick={clearFilters}>Limpiar filtros</Button>
                </div>

                <section aria-labelledby="foro-resultados" aria-busy={status === 'loading'} className="flex min-w-0 flex-1 flex-col gap-4">
                    <h2 id="foro-resultados" className="sr-only">Conversaciones</h2>
                    <div className="flex items-end justify-between gap-4">
                        <p aria-live="polite" className="text-body-sm text-text-secondary">
                            {status === 'ready' && `${visible.length} ${visible.length === 1 ? 'conversación' : 'conversaciones'}`}
                        </p>
                        {session
                            ? <Link to="/foro/nueva-pregunta" className={buttonClasses('primary', 'shrink-0')}>Nueva pregunta</Link>
                            : <Button className="shrink-0" onClick={openLogin}>Nueva pregunta</Button>}
                    </div>
                    {status === 'loading' && <ListState state="loading" loadingText="Cargando conversaciones…" />}
                    {status === 'error' && (
                        <ListState
                            state="error"
                            title="No se pudo cargar el foro"
                            message="Ha habido un problema al cargar las conversaciones. Comprueba la conexión e inténtalo de nuevo."
                            onAction={() => void reload()}
                        />
                    )}
                    {status === 'ready' && visible.length === 0 && (activeFilters > 0
                        ? <ListState state="empty" onAction={clearFilters} />
                        : <ListState state="empty" title="Todavía no hay conversaciones" message="Cuando alguien publique una pregunta aparecerá aquí." />)}
                    {status === 'ready' && visible.length > 0 && (
                        <ul className="flex flex-col gap-4">
                            {visible.map(question => (
                                <li key={question.id}>
                                    <QuestionCard question={question} answers={answerCounts.get(question.id) ?? 0} role={roleOf(question.authorId, session)} />
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                <div className="lg:w-[280px] lg:shrink-0">
                    <ForumSidebar />
                </div>
            </div>

            <Dialog
                title="Filtros"
                open={filtersOpen}
                onClose={() => setFiltersOpen(false)}
                footer={<Button variant="secondary" className="w-full" onClick={clearFilters}>Limpiar filtros</Button>}
            >
                <ForumFilters idPrefix="foro-movil" {...filterProps} />
            </Dialog>
        </div>
    )
}
