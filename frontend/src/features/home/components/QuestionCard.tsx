import { Link } from 'react-router-dom'
import Badge from '../../../components/ui/Badge'
import type { HomeQuestion } from '../types/home'

interface QuestionCardProps {
    question: HomeQuestion
    answers: number
}

function answersLabel(count: number) {
    if (count === 0) return 'Sin respuestas'
    return count === 1 ? '1 respuesta' : `${count} respuestas`
}

export default function QuestionCard({ question, answers }: QuestionCardProps) {
    const detail = [question.author?.name, answersLabel(answers)].filter(Boolean).join(' · ')
    return (
        <article className="group relative flex h-full flex-col items-start gap-3 rounded-[16px] border border-border-default bg-surface-default p-5 hover:border-action-secondary has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-state-focus lg:p-6">
            {(question.category || question.status === 'solved') && (
                <div className="flex flex-wrap items-center gap-2">
                    {question.category && <p className="text-overline font-bold tracking-[2px] text-text-brand uppercase">{question.category.name}</p>}
                    {question.status === 'solved' && <Badge variant="solucion" />}
                </div>
            )}
            <h3 className="text-[1.125rem] leading-[1.625rem] font-semibold text-text-heading lg:text-subtitle">
                <Link to={`/foro/${question.id}`} className="outline-none after:absolute after:inset-0 after:rounded-[16px] after:content-['']">{question.title}</Link>
            </h3>
            <p className="text-body-sm text-text-secondary">{detail}</p>
            <p aria-hidden className="text-label font-semibold text-text-link underline group-hover:text-action-primary-hover">Leer conversación →</p>
        </article>
    )
}
