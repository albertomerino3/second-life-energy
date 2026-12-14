import { Link } from 'react-router-dom'
import Badge from '../../../components/ui/Badge'
import AuthorInfo from './AuthorInfo'
import { answersLabel } from '../services/forumService'
import type { Question } from '../types/forum'

interface QuestionCardProps {
    question: Question
    answers: number
    role?: string
}

export default function QuestionCard({ question, answers, role }: QuestionCardProps) {
    const solved = question.status === 'solved'
    return (
        <article className="relative flex flex-col gap-3 rounded-lg border border-border-default bg-surface-default p-5 transition-colors hover:border-border-strong has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-state-focus lg:p-6">
            <div className="flex items-center justify-between gap-3">
                <AuthorInfo name={question.author?.name} role={role} date={question.createdAt} />
                <Badge variant={solved ? 'solucion' : 'rol'}>{solved ? 'Solucionado' : 'Abierta'}</Badge>
            </div>
            {question.category && <p className="text-overline font-bold tracking-[2px] text-text-brand uppercase">{question.category.name}</p>}
            <h3 className="text-[18px]/[26px] font-semibold text-text-heading lg:text-subtitle">
                <Link to={`/foro/${question.id}`} className="outline-none before:absolute before:inset-0 before:rounded-lg">
                    {question.title}
                </Link>
            </h3>
            <p className="line-clamp-2 text-body-sm text-text-secondary">{question.content}</p>
            <div className="flex items-center justify-between gap-3 border-t border-border-default pt-3">
                <p className="text-body-sm text-text-secondary">{answersLabel(answers)}</p>
                <span aria-hidden className="text-label font-semibold whitespace-nowrap text-text-link underline">Leer conversación →</span>
            </div>
        </article>
    )
}
