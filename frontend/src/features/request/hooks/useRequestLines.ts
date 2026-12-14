import { useSyncExternalStore } from 'react'
import { getRequestLines, subscribeRequest } from '../services/requestStore'

export function useRequestLines() {
    return useSyncExternalStore(subscribeRequest, getRequestLines)
}
