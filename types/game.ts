export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert'

export type Rarity =
  | 'consumer'
  | 'industrial'
  | 'milspec'
  | 'restricted'
  | 'classified'
  | 'covert'
  | 'contraband'

export interface CS2Item {
  id: string
  name: string
  imageUrl: string
  rarity: Rarity
}

export interface Tile {
  tileId: string
  itemId: string
  item: CS2Item
  isFlipped: boolean
  isMatched: boolean
}

export interface GameConfig {
  difficulty: Difficulty
  seed: string
  cols: number
  rows: number
}

export type GameStatus = 'idle' | 'playing' | 'paused' | 'menu' | 'complete'

export interface GameSession {
  config: GameConfig
  tiles: Tile[]
  moves: number
  startedAt: number
  elapsed: number
  status: GameStatus
  flippedIndices: number[]
  streak: number
  bestStreak: number
}

export interface GameHistoryEntry {
  id: string
  difficulty: Difficulty
  seed: string
  moves: number
  duration: number
  completedAt: number
}
