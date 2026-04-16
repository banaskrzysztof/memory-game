import { gameReducer } from '@/context/GameContext'
import type { GameSession, Tile, CS2Item } from '@/types/game'

const mockItem = (id: string): CS2Item => ({
  id,
  name: `Item ${id}`,
  imageUrl: `https://example.com/${id}.png`,
  rarity: 'milspec',
})

const mockTile = (itemId: string, overrides: Partial<Tile> = {}): Tile => ({
  tileId: crypto.randomUUID(),
  itemId,
  item: mockItem(itemId),
  isFlipped: false,
  isMatched: false,
  ...overrides,
})

const mockSession = (overrides: Partial<GameSession> = {}): GameSession => ({
  config: { difficulty: 'easy', seed: 'test', cols: 3, rows: 4 },
  tiles: [mockTile('a'), mockTile('b'), mockTile('a'), mockTile('b')],
  moves: 0,
  startedAt: Date.now(),
  elapsed: 0,
  status: 'playing',
  flippedIndices: [],
  streak: 0,
  bestStreak: 0,
  ...overrides,
})

const baseState = { session: mockSession(), history: [] }

describe('gameReducer', () => {
  describe('START_GAME', () => {
    it('creates new session with zero stats', () => {
      const state = gameReducer(
        { session: null, history: [] },
        {
          type: 'START_GAME',
          payload: { config: mockSession().config, tiles: mockSession().tiles },
        }
      )
      expect(state.session?.moves).toBe(0)
      expect(state.session?.streak).toBe(0)
      expect(state.session?.status).toBe('playing')
    })
  })

  describe('FLIP_TILE', () => {
    it('flips tile at index', () => {
      const state = gameReducer(baseState, { type: 'FLIP_TILE', payload: { index: 0 } })
      expect(state.session?.tiles[0]?.isFlipped).toBe(true)
    })

    it('does not affect other tiles', () => {
      const state = gameReducer(baseState, { type: 'FLIP_TILE', payload: { index: 0 } })
      expect(state.session?.tiles[1]?.isFlipped).toBe(false)
    })
  })

  describe('INCREMENT_MOVE', () => {
    it('increments moves by 1', () => {
      const state = gameReducer(baseState, { type: 'INCREMENT_MOVE' })
      expect(state.session?.moves).toBe(1)
    })
  })

  describe('INCREMENT_STREAK / RESET_STREAK', () => {
    it('increments streak', () => {
      const state = gameReducer(baseState, { type: 'INCREMENT_STREAK' })
      expect(state.session?.streak).toBe(1)
    })

    it('updates bestStreak when streak exceeds it', () => {
      const state1 = gameReducer(baseState, { type: 'INCREMENT_STREAK' })
      const state2 = gameReducer(state1, { type: 'INCREMENT_STREAK' })
      expect(state2.session?.bestStreak).toBe(2)
    })

    it('resets streak to 0', () => {
      const withStreak = { ...baseState, session: mockSession({ streak: 3 }) }
      const state = gameReducer(withStreak, { type: 'RESET_STREAK' })
      expect(state.session?.streak).toBe(0)
    })

    it('does not lower bestStreak on reset', () => {
      const withStreak = { ...baseState, session: mockSession({ streak: 3, bestStreak: 3 }) }
      const state = gameReducer(withStreak, { type: 'RESET_STREAK' })
      expect(state.session?.bestStreak).toBe(3)
    })
  })

  describe('PAUSE_GAME / RESUME_GAME / SHOW_MENU', () => {
    it('pauses game', () => {
      const state = gameReducer(baseState, { type: 'PAUSE_GAME' })
      expect(state.session?.status).toBe('paused')
    })

    it('resumes game', () => {
      const paused = { ...baseState, session: mockSession({ status: 'paused' }) }
      const state = gameReducer(paused, { type: 'RESUME_GAME' })
      expect(state.session?.status).toBe('playing')
    })

    it('sets status to menu', () => {
      const state = gameReducer(baseState, { type: 'SHOW_MENU' })
      expect(state.session?.status).toBe('menu')
    })

    it('does nothing when session is null', () => {
      const state = gameReducer({ session: null, history: [] }, { type: 'SHOW_MENU' })
      expect(state.session).toBeNull()
    })
  })

  describe('TICK', () => {
    it('increments elapsed when playing', () => {
      const state = gameReducer(baseState, { type: 'TICK', payload: { delta: 1000 } })
      expect(state.session?.elapsed).toBe(1000)
    })

    it('does not tick when paused', () => {
      const paused = { ...baseState, session: mockSession({ status: 'paused' }) }
      const state = gameReducer(paused, { type: 'TICK', payload: { delta: 1000 } })
      expect(state.session?.elapsed).toBe(0)
    })

    it('does not tick when in menu', () => {
      const menu = { ...baseState, session: mockSession({ status: 'menu' }) }
      const state = gameReducer(menu, { type: 'TICK', payload: { delta: 1000 } })
      expect(state.session?.elapsed).toBe(0)
    })
  })

  describe('COMPLETE_GAME', () => {
    it('sets status to complete', () => {
      const state = gameReducer(baseState, { type: 'COMPLETE_GAME' })
      expect(state.session?.status).toBe('complete')
    })
  })

  describe('RESET_GAME', () => {
    it('sets session to null', () => {
      const state = gameReducer(baseState, { type: 'RESET_GAME' })
      expect(state.session).toBeNull()
    })
  })

  describe('ADD_HISTORY_ENTRY', () => {
    it('adds entry to history', () => {
      const entry = {
        id: '1',
        difficulty: 'easy' as const,
        seed: 'test',
        moves: 10,
        duration: 30000,
        completedAt: Date.now(),
      }
      const state = gameReducer(
        { session: null, history: [] },
        { type: 'ADD_HISTORY_ENTRY', payload: entry }
      )
      expect(state.history).toHaveLength(1)
      expect(state.history[0]?.id).toBe('1')
    })

    it('prepends new entry', () => {
      const oldEntry = {
        id: 'old',
        difficulty: 'easy' as const,
        seed: 'x',
        moves: 5,
        duration: 10000,
        completedAt: 0,
      }
      const newEntry = {
        id: 'new',
        difficulty: 'easy' as const,
        seed: 'y',
        moves: 3,
        duration: 5000,
        completedAt: 1,
      }
      const state = gameReducer(
        { session: null, history: [oldEntry] },
        { type: 'ADD_HISTORY_ENTRY', payload: newEntry }
      )
      expect(state.history[0]?.id).toBe('new')
    })
  })

  describe('CLEAR_HISTORY', () => {
    it('empties history array', () => {
      const entry = {
        id: '1',
        difficulty: 'easy' as const,
        seed: 'x',
        moves: 5,
        duration: 10000,
        completedAt: 0,
      }
      const state = gameReducer({ session: null, history: [entry] }, { type: 'CLEAR_HISTORY' })
      expect(state.history).toHaveLength(0)
    })
  })
})
