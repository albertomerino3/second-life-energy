import type { ArticleType } from '../../articles/types/article'
import type { RequestLine } from '../types/request'

const KEY = 'second-life-energy-request'
export const REQUEST_EVENT = 'second-life-energy-request-change'

export const MAX_PER_KIT = 1
export const MAX_PER_COMPONENT = 10

let cachedRaw: string | null = null
let cachedLines: RequestLine[] = []

export function maxQuantity(type: ArticleType, stock: number) {
    return Math.max(0, Math.min(type === 'kit' ? MAX_PER_KIT : MAX_PER_COMPONENT, stock))
}

export function getRequestLines(): RequestLine[] {
    const raw = localStorage.getItem(KEY)
    if (raw === cachedRaw) return cachedLines
    cachedRaw = raw
    try {
        const parsed = JSON.parse(raw ?? '[]')
        cachedLines = Array.isArray(parsed) ? parsed : []
    } catch {
        cachedLines = []
    }
    return cachedLines
}

function save(lines: RequestLine[]) {
    localStorage.setItem(KEY, JSON.stringify(lines))
    window.dispatchEvent(new Event(REQUEST_EVENT))
}

export function addRequestLine(line: Omit<RequestLine, 'quantity'>, quantity = 1) {
    const lines = getRequestLines()
    const current = lines.find(item => item.articleId === line.articleId)
    const limit = maxQuantity(line.type, line.stock)
    if (limit === 0) return false
    const nextQuantity = Math.min(limit, (current?.quantity ?? 0) + quantity)
    if (current && current.quantity === nextQuantity) return false
    save(current
        ? lines.map(item => item.articleId === line.articleId ? { ...item, ...line, quantity: nextQuantity } : item)
        : [...lines, { ...line, quantity: nextQuantity }])
    return true
}

export function setRequestQuantity(articleId: number, quantity: number) {
    save(getRequestLines().map(item => item.articleId === articleId
        ? { ...item, quantity: Math.max(1, Math.min(maxQuantity(item.type, item.stock), quantity)) }
        : item))
}

export function removeRequestLine(articleId: number) {
    save(getRequestLines().filter(item => item.articleId !== articleId))
}

export function clearRequestLines() {
    save([])
}

export function syncRequestStock(articles: { id: number; stock: number }[]) {
    const stockById = new Map(articles.map(article => [article.id, article.stock]))
    const lines = getRequestLines()
    const next = lines.map(item => {
        const stock = stockById.get(item.articleId) ?? 0
        if (stock === item.stock) return item
        return { ...item, stock, quantity: Math.max(1, Math.min(maxQuantity(item.type, stock), item.quantity)) }
    })
    if (next.some((item, index) => item !== lines[index])) save(next)
}

export function subscribeRequest(callback: () => void) {
    const onStorage = (event: StorageEvent) => { if (event.key === KEY) callback() }
    window.addEventListener(REQUEST_EVENT, callback)
    window.addEventListener('storage', onStorage)
    return () => {
        window.removeEventListener(REQUEST_EVENT, callback)
        window.removeEventListener('storage', onStorage)
    }
}
