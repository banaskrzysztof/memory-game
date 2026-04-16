'use client'

import {
  createContext,
  useContext,
  useReducer,
  useCallback,
  useEffect,
  type ReactNode,
} from 'react'
import type { GameSession, GameConfig, GameHistoryEntry, Tile, CS2Item } from '@/types/game'
import {
  createTiles,
  flipTile,
  markMatched,
  hideUnmatched,
  checkMatch,
  isGameComplete,
} from '@/lib/gameEngine'
import { storageSet, storageRemove } from '@/lib/storage'
import {
  SESSION_STORAGE_KEY,
  HISTORY_STORAGE_KEY,
  FLIP_DELAY_MS,
  HISTORY_MAX_ENTRIES,
  DIFFICULTY_CONFIG,
} from '@/constants/game'

interface GameState {
  session: GameSession | null
  history: GameHistoryEntry[]
}

interface GameContextValue {
  state: GameState
  startGame: (config: GameConfig, items: CS2Item[]) => void
  handleTileClick: (index: number) => void
  pauseGame: () => void
  resumeGame: () => void
  showMenu: () => void
  clearHistory: () => void
  resetGame: () => void
  tick: (delta: number) => void
}

type GameAction =
  | { type: 'START_GAME'; payload: { config: GameConfig; tiles: Tile[] } }
  | { type: 'FLIP_TILE'; payload: { index: number } }
  | { type: 'MARK_MATCHED'; payload: { indexA: number; indexB: number } }
  | { type: 'HIDE_UNMATCHED'; payload: { indexA: number; indexB: number } }
  | { type: 'COMPLETE_GAME' }
  | { type: 'PAUSE_GAME' }
  | { type: 'RESUME_GAME' }
  | { type: 'SHOW_MENU' }
  | { type: 'INCREMENT_MOVE' }
  | { type: 'TICK'; payload: { delta: number } }
  | { type: 'SET_FLIPPED_INDICES'; payload: { indices: number[] } }
  | { type: 'INCREMENT_STREAK' }
  | { type: 'RESET_STREAK' }
  | { type: 'ADD_HISTORY_ENTRY'; payload: GameHistoryEntry }
  | { type: 'CLEAR_HISTORY' }
  | { type: 'RESET_GAME' }

function getInitialState(): GameState {
  if (typeof window === 'undefined') return { session: null, history: [] }

  try {
    const rawSession = localStorage.getItem(SESSION_STORAGE_KEY)
    const rawHistory = localStorage.getItem(HISTORY_STORAGE_KEY)
    const session: GameSession | null = rawSession ? JSON.parse(rawSession) : null
    const history: GameHistoryEntry[] = rawHistory ? JSON.parse(rawHistory) : []

    return {
      session: session
        ? { ...session, status: session.status === 'playing' ? 'menu' : session.status }
        : null,
      history,
    }
  } catch {
    return { session: null, history: [] }
  }
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START_GAME':
      return {
        ...state,
        session: {
          config: action.payload.config,
          tiles: action.payload.tiles,
          moves: 0,
          startedAt: Date.now(),
          elapsed: 0,
          status: 'playing',
          flippedIndices: [],
          streak: 0,
          bestStreak: 0,
        },
      }

    case 'FLIP_TILE': {
      if (!state.session) return state
      return {
        ...state,
        session: { ...state.session, tiles: flipTile(state.session.tiles, action.payload.index) },
      }
    }

    case 'MARK_MATCHED': {
      if (!state.session) return state
      return {
        ...state,
        session: {
          ...state.session,
          tiles: markMatched(state.session.tiles, action.payload.indexA, action.payload.indexB),
          flippedIndices: [],
        },
      }
    }

    case 'HIDE_UNMATCHED': {
      if (!state.session) return state
      return {
        ...state,
        session: {
          ...state.session,
          tiles: hideUnmatched(state.session.tiles, action.payload.indexA, action.payload.indexB),
          flippedIndices: [],
        },
      }
    }

    case 'COMPLETE_GAME': {
      if (!state.session) return state
      return { ...state, session: { ...state.session, status: 'complete' } }
    }

    case 'PAUSE_GAME': {
      if (!state.session) return state
      return { ...state, session: { ...state.session, status: 'paused' } }
    }

    case 'RESUME_GAME': {
      if (!state.session) return state
      return { ...state, session: { ...state.session, status: 'playing' } }
    }

    case 'SHOW_MENU': {
      if (!state.session) return state
      return { ...state, session: { ...state.session, status: 'menu' } }
    }

    case 'INCREMENT_MOVE': {
      if (!state.session) return state
      return { ...state, session: { ...state.session, moves: state.session.moves + 1 } }
    }

    case 'TICK': {
      if (!state.session || state.session.status !== 'playing') return state
      return {
        ...state,
        session: { ...state.session, elapsed: state.session.elapsed + action.payload.delta },
      }
    }

    case 'SET_FLIPPED_INDICES': {
      if (!state.session) return state
      return {
        ...state,
        session: { ...state.session, flippedIndices: action.payload.indices },
      }
    }

    case 'INCREMENT_STREAK': {
      if (!state.session) return state
      const newStreak = state.session.streak + 1
      return {
        ...state,
        session: {
          ...state.session,
          streak: newStreak,
          bestStreak: Math.max(state.session.bestStreak, newStreak),
        },
      }
    }

    case 'RESET_STREAK': {
      if (!state.session) return state
      return { ...state, session: { ...state.session, streak: 0 } }
    }

    case 'ADD_HISTORY_ENTRY':
      return {
        ...state,
        history: [action.payload, ...state.history].slice(0, HISTORY_MAX_ENTRIES),
      }

    case 'CLEAR_HISTORY':
      return { ...state, history: [] }

    case 'RESET_GAME':
      return { ...state, session: null }

    default:
      return state
  }
}

const GameContext = createContext<GameContextValue | null>(null)

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, undefined, getInitialState)

  useEffect(() => {
    if (state.session) {
      storageSet(SESSION_STORAGE_KEY, state.session)
    } else {
      storageRemove(SESSION_STORAGE_KEY)
    }
  }, [state.session])

  useEffect(() => {
    storageSet(HISTORY_STORAGE_KEY, state.history)
  }, [state.history])

  const startGame = useCallback((config: GameConfig, items: CS2Item[]) => {
    const { cols, rows } = DIFFICULTY_CONFIG[config.difficulty]
    const tiles = createTiles(items, { ...config, cols, rows })
    dispatch({ type: 'START_GAME', payload: { config: { ...config, cols, rows }, tiles } })
  }, [])

  const handleTileClick = useCallback(
    (index: number) => {
      const { session } = state
      if (!session || session.status !== 'playing') return

      const tile = session.tiles[index]
      if (!tile || tile.isFlipped || tile.isMatched) return
      if (session.flippedIndices.length >= 2) return

      dispatch({ type: 'FLIP_TILE', payload: { index } })

      const newFlipped = [...session.flippedIndices, index]
      dispatch({ type: 'SET_FLIPPED_INDICES', payload: { indices: newFlipped } })

      if (newFlipped.length !== 2) return

      dispatch({ type: 'INCREMENT_MOVE' })

      const [a, b] = newFlipped as [number, number]
      const tempTiles = flipTile(session.tiles, index)

      if (checkMatch(tempTiles, a, b)) {
        dispatch({ type: 'MARK_MATCHED', payload: { indexA: a, indexB: b } })
        dispatch({ type: 'INCREMENT_STREAK' })

        setTimeout(() => {
          const afterMatch = markMatched(tempTiles, a, b)

          if (isGameComplete(afterMatch)) {
            dispatch({ type: 'COMPLETE_GAME' })

            const entry: GameHistoryEntry = {
              id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
              difficulty: session.config.difficulty,
              seed: session.config.seed,
              moves: session.moves + 1,
              duration: session.elapsed,
              completedAt: Date.now(),
            }

            dispatch({ type: 'ADD_HISTORY_ENTRY', payload: entry })
            storageRemove(SESSION_STORAGE_KEY)
          }
        }, 100)

        return
      }

      dispatch({ type: 'RESET_STREAK' })

      setTimeout(() => {
        dispatch({ type: 'HIDE_UNMATCHED', payload: { indexA: a, indexB: b } })
      }, FLIP_DELAY_MS)
    },
    [state]
  )

  const pauseGame = useCallback(() => dispatch({ type: 'PAUSE_GAME' }), [])
  const resumeGame = useCallback(() => dispatch({ type: 'RESUME_GAME' }), [])
  const showMenu = useCallback(() => dispatch({ type: 'SHOW_MENU' }), [])
  const tick = useCallback((delta: number) => dispatch({ type: 'TICK', payload: { delta } }), [])
  const clearHistory = useCallback(() => {
    dispatch({ type: 'CLEAR_HISTORY' })
    storageRemove(HISTORY_STORAGE_KEY)
  }, [])
  const resetGame = useCallback(() => {
    dispatch({ type: 'RESET_GAME' })
    storageRemove(SESSION_STORAGE_KEY)
  }, [])

  return (
    <GameContext.Provider
      value={{
        state,
        startGame,
        handleTileClick,
        pauseGame,
        resumeGame,
        showMenu,
        clearHistory,
        resetGame,
        tick,
      }}
    >
      {children}
    </GameContext.Provider>
  )
}

export function useGameContext(): GameContextValue {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('useGameContext must be used within <GameProvider>')
  return ctx
}
