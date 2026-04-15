import type { Rarity } from '@/types/game'

export interface RarityColors {
  primary: string
  secondary: string
  glow: string
  label: string
}

export const RARITY_CONFIG: Record<Rarity, RarityColors> = {
  consumer: {
    primary: '#f1f5f9',
    secondary: '#94a3b8',
    glow: 'rgba(241,245,249,0.30)',
    label: 'Consumer Grade',
  },
  industrial: {
    primary: '#67e8f9',
    secondary: '#0ea5e9',
    glow: 'rgba(103,232,249,0.36)',
    label: 'Industrial Grade',
  },
  milspec: {
    primary: '#3b82f6',
    secondary: '#1d4ed8',
    glow: 'rgba(59,130,246,0.40)',
    label: 'Mil-Spec Grade',
  },
  restricted: {
    primary: '#a855f7',
    secondary: '#7e22ce',
    glow: 'rgba(168,85,247,0.40)',
    label: 'Restricted',
  },
  classified: {
    primary: '#ec4899',
    secondary: '#be185d',
    glow: 'rgba(236,72,153,0.40)',
    label: 'Classified',
  },
  covert: {
    primary: '#ef4444',
    secondary: '#b91c1c',
    glow: 'rgba(239,68,68,0.40)',
    label: 'Covert',
  },
  contraband: {
    primary: '#facc15',
    secondary: '#f59e0b',
    glow: 'rgba(250,204,21,0.42)',
    label: 'Contraband',
  },
}

export function buildCanvasGradient(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  rarity: Rarity
): CanvasGradient {
  const { primary, secondary } = RARITY_CONFIG[rarity]
  const grad = ctx.createLinearGradient(x, y, x + w, y + h)
  grad.addColorStop(0, secondary + '88')
  grad.addColorStop(0.4, '#1a1a2e')
  grad.addColorStop(0.6, '#0d0d1a')
  grad.addColorStop(1, primary + '44')
  return grad
}
