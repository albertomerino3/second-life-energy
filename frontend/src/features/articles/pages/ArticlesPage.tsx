import { useId, useState } from 'react'
import Button from '../../../components/ui/Button'
import ListState from '../../../components/ui/ListState'
import ArticleDeleteDialog from '../components/ArticleDeleteDialog'
import ArticleFormDialog from '../components/ArticleFormDialog'
import ArticleList from '../components/ArticleList'
import { useArticles } from '../hooks/useArticles'
import type { ArticleListItem } from '../types/article'

type DialogState =
    | { mode: 'form'; article: ArticleListItem | null }
    | { mode: 'delete'; article: ArticleListItem }
    | null

export default function ArticlesPage() {
    const titleId = useId()
    const { articles, categories, loading, error, reload, saveArticle, deleteArticle } = useArticles()
    const [dialog, setDialog] = useState<DialogState>(null)
    const [notice, setNotice] = useState('')
    const close = () => setDialog(null)

    function openForm(article: ArticleListItem | null) {
        setNotice('')
        setDialog({ mode: 'form', article })
    }

    return <section aria-labelledby={titleId} className="flex flex-col gap-6">
        <div>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex flex-col gap-1">
                    <h2 id={titleId} className="text-h3 font-semibold text-text-heading">Artículos</h2>
                    <p className="text-body-sm text-text-secondary">Kits y componentes del catálogo con su categoría, stock y estado de publicación.</p>
                </div>
                <Button onClick={() => openForm(null)} disabled={loading} className="w-full shrink-0 sm:w-auto">Nuevo artículo</Button>
            </div>
            <div aria-live="polite">
                {notice && <p className="mt-4 rounded-md border-l-4 border-state-success bg-state-success-surface px-4 py-3 text-body-sm text-text-primary">{notice}</p>}
            </div>
        </div>
        {loading ? <ListState state="loading" loadingText="Cargando artículos…" />
            : error ? <ListState state="error" title="No se pudieron cargar los artículos" onAction={() => void reload()} />
                : articles.length === 0 ? <ListState state="empty" title="Todavía no hay artículos"
                    message="Crea el primer kit o componente para que aparezca en el catálogo."
                    actionLabel="Nuevo artículo" onAction={() => openForm(null)} />
                    : <ArticleList articles={articles}
                        onEdit={article => openForm(article)}
                        onDelete={article => { setNotice(''); setDialog({ mode: 'delete', article }) }} />}
        {dialog?.mode === 'form' && <ArticleFormDialog
            key={dialog.article?.id ?? 'new'}
            article={dialog.article}
            categories={categories}
            onSubmit={async payload => {
                await saveArticle(dialog.article?.id ?? null, payload)
                setNotice(dialog.article ? 'Artículo actualizado.' : 'Artículo creado.')
            }}
            onClose={close} />}
        {dialog?.mode === 'delete' && <ArticleDeleteDialog
            article={dialog.article}
            onConfirm={async () => {
                await deleteArticle(dialog.article.id)
                setNotice('Artículo eliminado.')
            }}
            onClose={close} />}
    </section>
}
