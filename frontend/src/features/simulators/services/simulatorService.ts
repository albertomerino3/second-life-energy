import { apiFetch } from '../../../services/api'
import type { SimulationPlatform } from '../../simulations/types/simulation'
import type { Simulator } from '../types/simulator'
import fotoWokwi from '../../../assets/foto-simulador-wokwi.jpg'
import fotoFalstad from '../../../assets/foto-simulador-falstad.jpg'

export const simulatorService = {
    getAll: () => apiFetch<Simulator[]>('/simulations', { method: 'GET' }),
}

export const PLATFORMS: SimulationPlatform[] = ['wokwi', 'falstad']

export const PLATFORM_LABELS: Record<SimulationPlatform, string> = {
    wokwi: 'Wokwi',
    falstad: 'Falstad',
}

export const PLATFORM_FILTER_LABELS: Record<SimulationPlatform, string> = {
    wokwi: 'Wokwi',
    falstad: 'Falstad · CircuitJS1',
}

export const PLATFORM_PHOTOS: Record<SimulationPlatform, string> = {
    wokwi: fotoWokwi,
    falstad: fotoFalstad,
}

export function simulatorHost(simulator: Simulator) {
    let host: string
    try {
        host = new URL(simulator.url).hostname.replace(/^www\./, '')
    } catch {
        return simulator.url
    }
    return simulator.platform === 'falstad' ? `${host} (CircuitJS1)` : host
}
