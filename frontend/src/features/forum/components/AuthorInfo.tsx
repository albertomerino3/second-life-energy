import { formatDate } from '../services/forumService'

interface AuthorInfoProps {
    name?: string
    role?: string
    date: string
}

export default function AuthorInfo({ name = 'Usuario del foro', role, date }: AuthorInfoProps) {
    return (
        <div className="flex min-w-0 items-center gap-2 lg:gap-3">
            <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-full border border-primary-200 bg-surface-primary text-label font-semibold text-text-brand lg:size-10">
                {name.charAt(0).toUpperCase()}
            </span>
            <span className="flex min-w-0 flex-col">
                <span className="text-body-sm font-semibold text-text-primary">{role ? `${name} · ${role}` : name}</span>
                <span className="text-caption text-text-primary">
                    <span className="text-text-secondary">Fecha de publicación:</span> <time dateTime={date}>{formatDate(date)}</time>
                </span>
            </span>
        </div>
    )
}
