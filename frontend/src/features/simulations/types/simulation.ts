export const SIMULATION_PLATFORMS = ['falstad', 'wokwi'] as const

export type SimulationPlatform = typeof SIMULATION_PLATFORMS[number]

export interface Simulation {
    id: number
    title: string
    description: string
    platform: SimulationPlatform
    url: string
    objectives: string
    materials: string
}

export interface SimulationPayload {
    title: string
    description: string
    platform: SimulationPlatform
    url: string
    objectives: string
    materials: string
}
