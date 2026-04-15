import type { Difficulty } from '@/types/game'

export const DIFFICULTY_CONFIG: Record<
  Difficulty,
  { label: string; cols: number; rows: number; pairs: number }
> = {
  easy: { label: 'Easy', cols: 3, rows: 4, pairs: 6 },
  medium: { label: 'Medium', cols: 3, rows: 6, pairs: 9 },
  hard: { label: 'Hard', cols: 4, rows: 6, pairs: 12 },
  expert: { label: 'Expert', cols: 5, rows: 8, pairs: 20 },
}

export const DIFFICULTY_COLORS: Record<Difficulty, string> = {
  easy: 'text-green-400 border-green-400/30 bg-green-400/10',
  medium: 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10',
  hard: 'text-orange-400 border-orange-400/30 bg-orange-400/10',
  expert: 'text-purple-400 border-purple-400/30 bg-purple-400/10',
}

export const FLIP_DELAY_MS = 1000
export const HISTORY_MAX_ENTRIES = 50
export const SESSION_STORAGE_KEY = 'cs2-memory-session'
export const HISTORY_STORAGE_KEY = 'cs2-memory-history'
