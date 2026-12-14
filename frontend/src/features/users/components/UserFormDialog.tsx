import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import Button from '../../../components/ui/Button'
import Dialog from '../../../components/ui/Dialog'
import { Field, TextInput } from '../../../components/ui/FormField'
import { imageUrl } from '../../../services/api'
import type { User, UserPayload } from '../types/user'

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']

export default function UserFormDialog({ user, onSave, onClose }: {
    user: User | null
    onSave: (payload: UserPayload) => Promise<void>
    onClose: () => void
}) {
    const formId = useId()
    const submitting = useRef(false)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')
    const [values, setValues] = useState(() => ({
        name: user?.name ?? '',
        email: user?.email ?? '',
        password: '',
        isActive: user?.isActive ?? true,
    }))
    const [image, setImage] = useState<File | undefined>()
    const [preview, setPreview] = useState<string | undefined>()

    useEffect(() => {
        return () => { if (preview) URL.revokeObjectURL(preview) }
    }, [preview])

    const currentImage = image ? preview : user?.filename ? imageUrl(user.filename) : undefined

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (submitting.current) return

        const name = values.name.trim()
        const email = values.email.trim()

        if (!name || !email || name.length > 150 || email.length > 255) {
            setError('Revisa el nombre y el correo electrónico.')
            return
        }
        if ((!user && !values.password) || (values.password && values.password.length < 6)) {
            setError('La contraseña debe tener al menos 6 caracteres.')
            return
        }

        submitting.current = true
        setBusy(true)
        setError('')
        try {
            await onSave({ name, email, isActive: values.isActive, password: values.password || undefined, image })
            onClose()
        } catch {
            setError('No se pudo guardar el usuario. Comprueba que el correo no esté ya registrado e inténtalo de nuevo.')
            submitting.current = false
            setBusy(false)
        }
    }

    return <Dialog open size="md" title={user ? 'Editar usuario' : 'Nuevo usuario'}
        onClose={() => { if (!busy) onClose() }}
        footer={<>
            <Button variant="secondary" disabled={busy} onClick={onClose}>Cancelar</Button>
            <Button type="submit" form={formId} disabled={busy}>
                {busy ? 'Guardando…' : user ? 'Guardar cambios' : 'Crear usuario'}
            </Button>
        </>}>
        <form id={formId} onSubmit={handleSubmit} aria-busy={busy} className="flex flex-col gap-4">
            <fieldset disabled={busy} className="grid min-w-0 gap-4 sm:grid-cols-2">
                <legend className="sr-only">Datos del usuario</legend>
                <Field id={`${formId}-name`} label="Nombre *">
                    <TextInput id={`${formId}-name`} name="name" required maxLength={150} pattern=".*\S.*" autoComplete="off"
                        value={values.name}
                        onChange={event => setValues(previous => ({ ...previous, name: event.target.value }))} />
                </Field>
                <Field id={`${formId}-email`} label="Correo electrónico *">
                    <TextInput id={`${formId}-email`} name="email" type="email" required maxLength={255} autoComplete="off"
                        value={values.email}
                        onChange={event => setValues(previous => ({ ...previous, email: event.target.value }))} />
                </Field>
                <Field id={`${formId}-password`} label={user ? 'Nueva contraseña (opcional)' : 'Contraseña *'}
                    hint={user ? 'Déjala vacía para mantener la actual. Mínimo 6 caracteres.' : 'Mínimo 6 caracteres.'} className="sm:col-span-2">
                    <TextInput id={`${formId}-password`} name="password" type="password" autoComplete="new-password" required={!user} minLength={6}
                        describedBy={`${formId}-password-message`} value={values.password}
                        onChange={event => setValues(previous => ({ ...previous, password: event.target.value }))} />
                </Field>
                <label className="flex min-h-11 items-center gap-3 text-body text-text-primary sm:col-span-2">
                    <input name="isActive" type="checkbox" checked={values.isActive}
                        className="size-5 shrink-0 accent-action-primary"
                        onChange={event => setValues(previous => ({ ...previous, isActive: event.target.checked }))} />
                    Cuenta activa
                </label>
                <div className="flex flex-col gap-2 sm:col-span-2">
                    <label htmlFor={`${formId}-image`} className="text-body-sm font-semibold text-text-primary">Imagen de perfil (opcional)</label>
                    {currentImage && <img src={currentImage} alt="Vista previa de la imagen de perfil" width={96} height={96}
                        className="size-24 rounded-full border border-border-default object-cover" />}
                    <input id={`${formId}-image`} type="file" accept={IMAGE_TYPES.join(',')}
                        aria-describedby={`${formId}-image-help`}
                        className="block w-full text-body-sm text-text-secondary file:mr-3 file:h-11 file:cursor-pointer file:rounded-md file:border file:border-action-secondary file:bg-surface-default file:px-4 file:text-label file:font-semibold file:text-text-link hover:file:bg-action-ghost-active"
                        onChange={event => {
                            const file = event.target.files?.[0]
                            if (file && (!IMAGE_TYPES.includes(file.type) || file.size > 5 * 1024 * 1024)) {
                                setError('Elige una imagen JPEG, PNG, WebP, GIF o AVIF de 5 MB como máximo.')
                                event.target.value = ''
                                setImage(undefined)
                                setPreview(undefined)
                                return
                            }
                            setError('')
                            setImage(file)
                            setPreview(file ? URL.createObjectURL(file) : undefined)
                        }} />
                    <p id={`${formId}-image-help`} className="text-caption text-text-secondary">
                        JPEG, PNG, WebP, GIF o AVIF. Máximo 5 MB.
                        {user && ' Déjalo vacío para mantener la imagen actual.'}
                    </p>
                </div>
            </fieldset>
            {error && <p role="alert" className="rounded-md border-l-4 border-state-error bg-state-error-surface px-4 py-3 text-body-sm text-text-primary">
                <span aria-hidden="true">⚠ </span>{error}
            </p>}
        </form>
    </Dialog>
}
