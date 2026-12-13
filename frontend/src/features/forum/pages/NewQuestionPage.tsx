import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../../../components/ui/Button'
import { Field, SelectInput, TextArea, TextInput } from '../../../components/ui/FormField'
import { buttonClasses } from '../../../components/ui/buttonClasses'
import { useLayout } from '../../../components/layout/layoutContext'
import { useSession } from '../../../hooks/useSession'
import ParticipationNotice from '../components/ParticipationNotice'
import { forumService } from '../services/forumService'
import type { ForumCategory } from '../types/forum'

type FieldName = 'title' | 'categoryId' | 'content'
type Values = Record<FieldName, string>
type Errors = Partial<Record<FieldName, string>>

const FIELD_IDS: Record<FieldName, string> = {
    title: 'pregunta-titulo',
    categoryId: 'pregunta-categoria',
    content: 'pregunta-contenido',
}

function validate(values: Values): Errors {
    const errors: Errors = {}
    const title = values.title.trim()
    const content = values.content.trim()
    if (!title) errors.title = 'Error: escribe el título de tu pregunta.'
    else if (title.length < 15 || title.length > 120) errors.title = `Error: el título debe tener entre 15 y 120 caracteres (ahora tiene ${title.length}).`
    if (!values.categoryId) errors.categoryId = 'Error: elige una categoría.'
    if (!content) errors.content = 'Error: describe el problema para que te puedan ayudar.'
    else if (/http:\/\//i.test(content)) errors.content = 'Error: los enlaces externos deben ser HTTPS.'
    return errors
}

const cardClasses = 'flex flex-col gap-5 rounded-2xl border border-border-default bg-surface-default p-6 lg:p-8'

export default function NewQuestionPage() {
    const session = useSession()
    const signedIn = !!session
    const { openLogin } = useLayout()
    const navigate = useNavigate()
    const [categories, setCategories] = useState<ForumCategory[]>([])
    const [categoriesStatus, setCategoriesStatus] = useState<'loading' | 'ready' | 'error'>('loading')
    const [values, setValues] = useState<Values>({ title: '', categoryId: '', content: '' })
    const [errors, setErrors] = useState<Errors>({})
    const [submitted, setSubmitted] = useState(false)
    const [sending, setSending] = useState(false)
    const [serverError, setServerError] = useState('')

    useEffect(() => {
        if (!signedIn) return
        let active = true
        forumService.getCategories().then(
            list => {
                if (!active) return
                setCategories(list)
                setCategoriesStatus('ready')
            },
            () => { if (active) setCategoriesStatus('error') },
        )
        return () => { active = false }
    }, [signedIn])

    async function retryCategories() {
        setCategoriesStatus('loading')
        try {
            setCategories(await forumService.getCategories())
            setCategoriesStatus('ready')
        } catch {
            setCategoriesStatus('error')
        }
    }

    function change(field: FieldName, value: string) {
        const next = { ...values, [field]: value }
        setValues(next)
        if (submitted) setErrors(validate(next))
    }

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setSubmitted(true)
        setServerError('')
        const found = validate(values)
        setErrors(found)
        const firstInvalid = (Object.keys(FIELD_IDS) as FieldName[]).find(field => found[field])
        if (firstInvalid) {
            document.getElementById(FIELD_IDS[firstInvalid])?.focus()
            return
        }
        if (!session?.userId) {
            setServerError('No se pudo identificar tu cuenta. Cierra sesión y vuelve a entrar.')
            return
        }
        setSending(true)
        try {
            const created = await forumService.createQuestion({
                categoryId: Number(values.categoryId),
                authorId: session.userId,
                title: values.title.trim(),
                content: values.content.trim(),
                status: 'open',
            })
            navigate(`/foro/${created.id}`)
        } catch (error) {
            setServerError(error instanceof Error ? error.message : 'No se pudo publicar la pregunta.')
            setSending(false)
        }
    }

    const described = (field: FieldName) => `${FIELD_IDS[field]}-message`

    return (
        <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 pt-8 pb-12 lg:gap-8 lg:px-16 lg:pt-12 lg:pb-16">
            <h1 className="text-[28px]/[34px] font-bold text-text-heading lg:text-h2">Nueva pregunta</h1>

            {!signedIn && (
                <section aria-labelledby="pregunta-acceso" className={cardClasses}>
                    <h2 id="pregunta-acceso" className="text-[18px]/[26px] font-semibold text-text-heading lg:text-subtitle">Necesitas una cuenta invitada</h2>
                    <p className="text-body text-text-secondary">
                        Leer es libre. Para preguntar, responder o marcar una solución pide una invitación a tu docente e inicia sesión con tu cuenta invitada.
                    </p>
                    <ParticipationNotice action="preguntar" onLogin={openLogin}>
                        <Link to="/foro" className={buttonClasses('secondary')}>Volver al foro</Link>
                    </ParticipationNotice>
                </section>
            )}

            {signedIn && (
                <form noValidate onSubmit={submit} aria-label="Nueva pregunta" className={cardClasses}>
                    <Field id={FIELD_IDS.title} label="Título *" hint="Entre 15 y 120 caracteres." error={errors.title}>
                        <TextInput
                            id={FIELD_IDS.title}
                            value={values.title}
                            onChange={event => change('title', event.target.value)}
                            placeholder="¿Por qué no se enciende mi LED?"
                            hasError={!!errors.title}
                            describedBy={described('title')}
                            required
                        />
                    </Field>
                    <Field
                        id={FIELD_IDS.categoryId}
                        label="Categoría *"
                        error={errors.categoryId ?? (categoriesStatus === 'error' ? 'Error: no se pudieron cargar las categorías.' : undefined)}
                    >
                        <SelectInput
                            id={FIELD_IDS.categoryId}
                            value={values.categoryId}
                            onChange={event => change('categoryId', event.target.value)}
                            disabled={categoriesStatus !== 'ready'}
                            hasError={!!errors.categoryId || categoriesStatus === 'error'}
                            describedBy={described('categoryId')}
                            required
                        >
                            <option value="" disabled>{categoriesStatus === 'loading' ? 'Cargando categorías…' : 'Elige una categoría'}</option>
                            {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
                        </SelectInput>
                    </Field>
                    {categoriesStatus === 'error' && (
                        <Button variant="tertiary" className="-mt-3 self-start" onClick={() => void retryCategories()}>Reintentar</Button>
                    )}
                    <Field id={FIELD_IDS.content} label="Describe el problema *" error={errors.content}>
                        <TextArea
                            id={FIELD_IDS.content}
                            value={values.content}
                            rows={3}
                            onChange={event => change('content', event.target.value)}
                            placeholder="Qué has montado, qué esperabas que pasara y qué ocurre en realidad…"
                            hasError={!!errors.content}
                            describedBy={errors.content ? described('content') : undefined}
                            required
                        />
                    </Field>
                    <p className="rounded-md border-l-4 border-state-warning bg-state-warning-surface p-4 text-body-sm font-semibold text-state-on-warning">
                        No incluyas datos personales. Los enlaces externos deben ser HTTPS.
                    </p>
                    {serverError && <p role="alert" className="rounded-md bg-state-error-surface px-3 py-2 text-body-sm font-semibold text-state-error">⚠ {serverError}</p>}
                    <div className="flex flex-wrap gap-x-3 gap-y-2">
                        <Button type="submit" disabled={sending}>{sending ? 'Publicando…' : 'Publicar'}</Button>
                        <Link to="/foro" className={buttonClasses('secondary')}>Cancelar</Link>
                    </div>
                </form>
            )}
        </div>
    )
}
