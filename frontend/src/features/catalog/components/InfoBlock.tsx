import { useId } from 'react'
import type { ReactNode } from 'react'

export interface InfoItem {
    label?: string
    value: ReactNode
}

interface InfoBlockProps {
    title: string
    items: InfoItem[]
}

const rowClasses = 'flex gap-3 border-b border-border-default py-1 last:border-b-0 lg:gap-0'

export default function InfoBlock({ title, items }: InfoBlockProps) {
    const id = useId()
    const labelled = items.every(item => item.label)
    return (
        <section aria-labelledby={id} className="flex flex-col gap-2">
            <h2 id={id} className="text-overline font-bold tracking-[2px] text-text-brand uppercase">{title}</h2>
            <div className="rounded-lg border border-border-default bg-surface-default px-4 py-1 text-body-sm font-semibold">
                {labelled
                    ? (
                        <dl className="flex flex-col">
                            {items.map(item => (
                                <div key={item.label} className={rowClasses}>
                                    <dt className="w-[130px] shrink-0 text-text-secondary lg:w-[180px]">{item.label}</dt>
                                    <dd className="min-w-0 flex-1 text-text-primary">{item.value}</dd>
                                </div>
                            ))}
                        </dl>
                    )
                    : (
                        <ul className="flex flex-col">
                            {items.map((item, index) => <li key={index} className={`${rowClasses} text-text-primary`}>{item.value}</li>)}
                        </ul>
                    )}
            </div>
        </section>
    )
}
