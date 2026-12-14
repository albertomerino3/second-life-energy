import { Link } from 'react-router-dom'

export interface Shortcut {
    to: string
    photo: string
    count: string | null
    title: string
    description: string
    linkText: string
}

export default function ShortcutCard({ to, photo, count, title, description, linkText }: Shortcut) {
    return (
        <div className="group relative flex h-full items-center gap-4 rounded-[16px] border border-border-default bg-surface-default py-3 pr-4 pl-3 hover:border-action-secondary has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-state-focus lg:flex-col lg:items-stretch lg:gap-3 lg:px-3 lg:pt-3 lg:pb-6">
            <img src={photo} alt="" className="size-[88px] shrink-0 rounded-[10px] object-cover lg:h-[140px] lg:w-full" />
            <div className="flex min-w-0 flex-1 flex-col gap-1 lg:gap-2 lg:px-3 lg:pt-1">
                {count && <p className="text-overline font-bold tracking-[2px] text-text-brand uppercase">{count}</p>}
                <h3 className="text-[1.125rem] leading-[1.625rem] font-semibold text-text-heading lg:text-subtitle">
                    <Link to={to} className="outline-none after:absolute after:inset-0 after:rounded-[16px] after:content-['']">{title}</Link>
                </h3>
                <p className="text-body-sm text-text-secondary">{description}</p>
                <p aria-hidden className="hidden text-label font-semibold text-text-link underline group-hover:text-action-primary-hover lg:block">{linkText} →</p>
            </div>
            <span aria-hidden className="shrink-0 text-label font-semibold text-text-link underline lg:hidden">→</span>
        </div>
    )
}
