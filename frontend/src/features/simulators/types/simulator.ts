import type { ArticleType } from '../../articles/types/article'
import type { Simulation } from '../../simulations/types/simulation'

export interface SimulatorArticle {
    id: number
    name: string
    type: ArticleType
}

export interface SimulatorResource {
    id: number
    title: string
    type: string
    url: string
}

export interface Simulator extends Simulation {
    articles: SimulatorArticle[]
    resources: SimulatorResource[]
}
