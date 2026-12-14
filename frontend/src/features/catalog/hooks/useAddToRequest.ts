import { useCallback, useState } from 'react'
import { MAX_PER_COMPONENT, addRequestLine, getRequestLines, maxQuantity } from '../../request/services/requestStore'
import { unitsLabel } from '../services/catalogService'
import type { CatalogArticle, RequestNotice } from '../types/catalog'

function limitText(article: CatalogArticle, limit: number) {
    if (article.type === 'kit') return 'Máx. 1 unidad por kit · límite alcanzado.'
    if (limit < MAX_PER_COMPONENT) return `Has alcanzado el máximo disponible: ${unitsLabel(limit)} en stock.`
    return `Has alcanzado el máximo: ${MAX_PER_COMPONENT} unidades por componente.`
}

export function useAddToRequest() {
    const [notice, setNotice] = useState<RequestNotice | null>(null)

    const add = useCallback((article: CatalogArticle, quantity = 1) => {
        const limit = maxQuantity(article.type, article.stock)
        const before = getRequestLines().find(line => line.articleId === article.id)?.quantity ?? 0
        const added = addRequestLine({
            articleId: article.id,
            name: article.name,
            type: article.type,
            categoryName: article.category.name,
            stock: article.stock,
        }, quantity)
        const after = Math.min(limit, before + quantity)
        const id = Date.now()

        if (limit === 0) {
            setNotice({ id, tone: 'limit', text: `«${article.name}» está agotado: no se puede añadir a tu solicitud.` })
            return
        }
        if (!added) {
            setNotice({ id, tone: 'limit', text: `«${article.name}» ya está en tu solicitud con ${unitsLabel(before)}. ${limitText(article, limit)}` })
            return
        }
        const partial = before + quantity > limit ? ` Solo se ha${after - before === 1 ? '' : 'n'} añadido ${unitsLabel(after - before)}.` : ''
        const reached = after >= limit ? ` ${limitText(article, limit)}` : ''
        setNotice({ id, tone: 'success', text: `«${article.name}» añadido a tu solicitud: ahora tienes ${unitsLabel(after)}.${partial}${reached}` })
    }, [])

    return { notice, add }
}
