import {
  createTiles,
  checkMatch,
  isGameComplete,
  flipTile,
  markMatched,
  hideUnmatched,
  formatDuration,
} from '@/lib/gameEngine'
import type { CS2Item, GameConfig } from '@/types/game'

const mockItem = (id: string): CS2Item => ({
  id,
  name: `Item ${id}`,
  imageUrl: `https://example.com/${id}.png`,
  rarity: 'milspec',
})

const mockConfig: GameConfig = {
  difficulty: 'easy',
  seed: 'test',
  cols: 3,
  rows: 4,
}

const mockItems: CS2Item[] = Array.from({ length: 6 }, (_, i) => mockItem(String(i)))

describe('createTiles', () => {
  it('creates 2x pairs tiles', () => {
    const tiles = createTiles(mockItems, mockConfig)
    expect(tiles).toHaveLength(12)
  })

  it('each item appears exactly twice', () => {
    const tiles = createTiles(mockItems, mockConfig)
    mockItems.forEach((item) => {
      const count = tiles.filter((t) => t.item.id === item.id).length
      expect(count).toBe(2)
    })
  })

  it('all tiles start face-down', () => {
    const tiles = createTiles(mockItems, mockConfig)
    tiles.forEach((tile) => {
      expect(tile.isFlipped).toBe(false)
      expect(tile.isMatched).toBe(false)
    })
  })

  it('creates correct number of tiles', () => {
    const tiles = createTiles(mockItems, mockConfig)
    expect(tiles).toHaveLength(mockItems.length * 2)
  })
})

describe('flipTile', () => {
  it('flips a tile at given index', () => {
    const tiles = createTiles(mockItems, mockConfig)
    const flipped = flipTile(tiles, 0)
    expect(flipped[0]?.isFlipped).toBe(true)
    expect(flipped[1]?.isFlipped).toBe(false)
  })

  it('does not mutate original array', () => {
    const tiles = createTiles(mockItems, mockConfig)
    const flipped = flipTile(tiles, 0)
    expect(tiles[0]?.isFlipped).toBe(false)
    expect(flipped).not.toBe(tiles)
  })
})

describe('checkMatch', () => {
  it('returns true for matching pair', () => {
    const tiles = createTiles(mockItems, mockConfig)
    const firstItem = tiles[0]!.item
    const matchIndex = tiles.findIndex((t, i) => i !== 0 && t.item.id === firstItem.id)
    const flipped = flipTile(flipTile(tiles, 0), matchIndex)
    expect(checkMatch(flipped, 0, matchIndex)).toBe(true)
  })

  it('returns false for non-matching pair', () => {
    const tiles = createTiles(mockItems, mockConfig)
    const firstItem = tiles[0]!.item
    const nonMatchIndex = tiles.findIndex((t) => t.item.id !== firstItem.id)
    const flipped = flipTile(flipTile(tiles, 0), nonMatchIndex)
    expect(checkMatch(flipped, 0, nonMatchIndex)).toBe(false)
  })
})

describe('markMatched', () => {
  it('marks both tiles as matched', () => {
    const tiles = createTiles(mockItems, mockConfig)
    const result = markMatched(tiles, 0, 1)
    expect(result[0]?.isMatched).toBe(true)
    expect(result[1]?.isMatched).toBe(true)
  })
})

describe('hideUnmatched', () => {
  it('flips tiles face-down', () => {
    let tiles = createTiles(mockItems, mockConfig)
    tiles = flipTile(flipTile(tiles, 0), 1)
    const result = hideUnmatched(tiles, 0, 1)
    expect(result[0]?.isFlipped).toBe(false)
    expect(result[1]?.isFlipped).toBe(false)
  })
})

describe('isGameComplete', () => {
  it('returns false when not all tiles matched', () => {
    const tiles = createTiles(mockItems, mockConfig)
    expect(isGameComplete(tiles)).toBe(false)
  })

  it('returns true when all tiles matched', () => {
    const tiles = createTiles(mockItems, mockConfig).map((t) => ({ ...t, isMatched: true }))
    expect(isGameComplete(tiles)).toBe(true)
  })
})

describe('formatDuration', () => {
  it('formats seconds correctly', () => {
    expect(formatDuration(0)).toBe('00:00')
    expect(formatDuration(1000)).toBe('00:01')
    expect(formatDuration(60000)).toBe('01:00')
    expect(formatDuration(90000)).toBe('01:30')
    expect(formatDuration(3600000)).toBe('60:00')
  })
})
