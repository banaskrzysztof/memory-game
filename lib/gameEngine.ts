import type { CS2Item, GameConfig, Tile } from '@/types/game'
import { createSeededRandom, shuffleArray } from '@/lib/seededRandom'
import { DIFFICULTY_CONFIG } from '@/constants/game'

export function getItemsForGame(items: CS2Item[], pairsNeeded: number): CS2Item[] {
  return items.slice(0, pairsNeeded)
}

export function createTiles(items: CS2Item[], config: GameConfig): Tile[] {
  const { pairs } = DIFFICULTY_CONFIG[config.difficulty]
  const selected = getItemsForGame(items, pairs)
  const rng = createSeededRandom(config.seed)

  const paired: CS2Item[] = [...selected, ...selected]
  const shuffled = shuffleArray(paired, rng)

  return shuffled.map((item, index) => ({
    tileId: `tile-${index}`,
    itemId: item.id,
    item,
    isFlipped: false,
    isMatched: false,
  }))
}

export function checkMatch(tiles: Tile[], indexA: number, indexB: number): boolean {
  const a = tiles[indexA]
  const b = tiles[indexB]
  if (!a || !b) return false
  return a.itemId === b.itemId
}

export function isGameComplete(tiles: Tile[]): boolean {
  return tiles.length > 0 && tiles.every((t) => t.isMatched)
}

export function flipTile(tiles: Tile[], index: number): Tile[] {
  return tiles.map((t, i) => (i === index ? { ...t, isFlipped: true } : t))
}

export function markMatched(tiles: Tile[], indexA: number, indexB: number): Tile[] {
  return tiles.map((t, i) =>
    i === indexA || i === indexB ? { ...t, isMatched: true, isFlipped: true } : t
  )
}

export function hideUnmatched(tiles: Tile[], indexA: number, indexB: number): Tile[] {
  return tiles.map((t, i) => (i === indexA || i === indexB ? { ...t, isFlipped: false } : t))
}

export function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}
