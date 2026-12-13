import { useOutletContext } from 'react-router-dom'

export interface LayoutContext {
    openLogin: () => void
    openActivate: () => void
    openPrivacy: () => void
}

export function useLayout() {
    return useOutletContext<LayoutContext>()
}
