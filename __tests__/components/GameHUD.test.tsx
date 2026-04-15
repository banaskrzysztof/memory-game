import { render, screen, fireEvent } from '@testing-library/react'
import { GameHUD } from '@/components/game/GameHUD'
import type { GameSession } from '@/types/game'
import PlayIcon from '@/assets/play.svg'
console.log('PlayIcon:', typeof PlayIcon, PlayIcon)

const mockSession = (overrides: Partial<GameSession> = {}): GameSession => ({
  config: { difficulty: 'easy', seed: 'test', cols: 3, rows: 4 },
  tiles: [],
  moves: 5,
  startedAt: Date.now(),
  elapsed: 90000,
  status: 'playing',
  flippedIndices: [],
  streak: 0,
  bestStreak: 0,
  ...overrides,
})

describe('GameHUD', () => {
  const defaultProps = {
    session: mockSession(),
    onPause: jest.fn(),
    onResume: jest.fn(),
    isMuted: false,
    onToggleMute: jest.fn(),
  }

  it('renders moves, time and pairs', () => {
    render(<GameHUD {...defaultProps} />)
    expect(screen.getByText('5')).toBeInTheDocument()
    expect(screen.getByText('01:30')).toBeInTheDocument()
    expect(screen.getByText('0/6')).toBeInTheDocument()
  })

  it('calls onPause when playing and pause clicked', () => {
    const onPause = jest.fn()
    render(<GameHUD {...defaultProps} onPause={onPause} />)
    fireEvent.click(screen.getByRole('button', { name: /pause game/i }))
    expect(onPause).toHaveBeenCalledTimes(1)
  })

  it('calls onResume when paused and resume clicked', () => {
    const onResume = jest.fn()
    render(
      <GameHUD {...defaultProps} session={mockSession({ status: 'paused' })} onResume={onResume} />
    )
    fireEvent.click(screen.getByRole('button', { name: /resume game/i }))
    expect(onResume).toHaveBeenCalledTimes(1)
  })

  it('calls onToggleMute when mute button clicked', () => {
    const onToggleMute = jest.fn()
    render(<GameHUD {...defaultProps} onToggleMute={onToggleMute} />)
    fireEvent.click(screen.getByRole('button', { name: /mute/i }))
    expect(onToggleMute).toHaveBeenCalledTimes(1)
  })

  it('shows streak stat when streak >= 2', () => {
    render(<GameHUD {...defaultProps} session={mockSession({ streak: 3 })} />)
    expect(screen.getByText('3')).toBeInTheDocument()
    expect(screen.getByText(/streak/i)).toBeInTheDocument()
  })

  it('hides streak stat when streak < 2', () => {
    render(<GameHUD {...defaultProps} session={mockSession({ streak: 1 })} />)
    expect(screen.queryByText(/streak/i)).not.toBeInTheDocument()
  })
})
