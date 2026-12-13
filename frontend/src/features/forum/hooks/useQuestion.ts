import { useCallback, useEffect, useState } from 'react'
import { forumService, isNotFound } from '../services/forumService'
import type { QuestionDetail } from '../types/forum'

interface QuestionState {
    key: string
    status: 'loading' | 'ready' | 'not-found' | 'error'
    question: QuestionDetail | null
    reasons: Map<string, string>
}

async function loadQuestion(key: string, rawId: string | undefined, isModerator: boolean): Promise<QuestionState> {
    const id = Number(rawId)
    const empty = { key, question: null, reasons: new Map<string, string>() }
    if (!Number.isInteger(id) || id <= 0) return { ...empty, status: 'not-found' }
    try {
        const [question, moderations] = await Promise.all([
            forumService.getQuestion(id),
            isModerator ? forumService.getModerations().catch(() => []) : Promise.resolve([]),
        ])
        if (question.status === 'hidden' && !isModerator) return { ...empty, status: 'not-found' }
        const reasons = new Map<string, string>()
        moderations.filter(item => item.action === 'hide').forEach(item => {
            if (item.questionId) reasons.set(`question-${item.questionId}`, item.reason)
            if (item.answerId) reasons.set(`answer-${item.answerId}`, item.reason)
        })
        return { key, status: 'ready', question, reasons }
    } catch (error) {
        return { ...empty, status: isNotFound(error) ? 'not-found' : 'error' }
    }
}

export function useQuestion(rawId: string | undefined, isModerator: boolean) {
    const key = `${rawId}|${isModerator}`
    const [state, setState] = useState<QuestionState>({ key: '', status: 'loading', question: null, reasons: new Map() })

    useEffect(() => {
        let active = true
        void loadQuestion(key, rawId, isModerator).then(next => { if (active) setState(next) })
        return () => { active = false }
    }, [key, rawId, isModerator])

    const reload = useCallback(async (quiet = false) => {
        if (!quiet) setState(current => ({ ...current, key: '' }))
        setState(await loadQuestion(key, rawId, isModerator))
    }, [key, rawId, isModerator])

    const current = state.key === key
    return {
        status: current ? state.status : 'loading',
        question: current ? state.question : null,
        reasons: state.reasons,
        reload,
    }
}
