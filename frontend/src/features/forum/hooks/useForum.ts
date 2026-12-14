import { useCallback, useEffect, useState } from 'react'
import { forumService } from '../services/forumService'
import type { ForumCategory, Question } from '../types/forum'

interface ForumState {
    status: 'loading' | 'ready' | 'error'
    categories: ForumCategory[]
    questions: Question[]
    answerCounts: Map<number, number>
}

const initial: ForumState = { status: 'loading', categories: [], questions: [], answerCounts: new Map() }

async function loadForum(): Promise<ForumState> {
    try {
        const [categories, questions, answers] = await Promise.all([
            forumService.getCategories(),
            forumService.getQuestions(),
            forumService.getAnswers(),
        ])
        const answerCounts = new Map<number, number>()
        answers.forEach(answer => {
            if (answer.status !== 'published' || !answer.questionId) return
            answerCounts.set(answer.questionId, (answerCounts.get(answer.questionId) ?? 0) + 1)
        })
        return { status: 'ready', categories, questions: questions.filter(question => question.status !== 'hidden'), answerCounts }
    } catch {
        return { ...initial, status: 'error' }
    }
}

export function useForum() {
    const [state, setState] = useState<ForumState>(initial)

    useEffect(() => {
        let active = true
        void loadForum().then(next => { if (active) setState(next) })
        return () => { active = false }
    }, [])

    const reload = useCallback(async () => {
        setState(current => ({ ...current, status: 'loading' }))
        setState(await loadForum())
    }, [])

    return { ...state, reload }
}
