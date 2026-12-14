import Badge from '../../../components/ui/Badge'
import type { BadgeVariant } from '../../../components/ui/Badge'
import type { ArticleStatus } from '../types/article'
import { ARTICLE_STATUS_LABELS } from './articleLabels'

const VARIANTS: Record<ArticleStatus, BadgeVariant> = {
    draft: 'borrador',
    in_review: 'simulacion',
    published: 'disponible',
    returned: 'agotado',
}

export default function ArticleStatusBadge({ status }: { status: ArticleStatus }) {
    return <Badge variant={VARIANTS[status] ?? 'tipo'}>{ARTICLE_STATUS_LABELS[status] ?? status}</Badge>
}
