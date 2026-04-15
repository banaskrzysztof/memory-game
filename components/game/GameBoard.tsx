'use client'

import { useCallback, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { CS2Item, Difficulty } from '@/types/game'
import { useGameContext } from '@/context/GameContext'
import { useTimer } from '@/hooks/useTimer'
import { useSound } from '@/hooks/useSound'
import { GameControls } from '@/components/game/GameControls'
import { GameHUD } from '@/components/game/GameHUD'
import { GameCanvas } from '@/components/game/GameCanvas'
import { GameOver } from '@/components/game/GameOver'
import { Button } from '@/components/ui/Button'
import { useMounted } from '@/hooks/useMounted'
import PauseIcon from '@/assets/pause.svg'
import BackIcon from '@/assets/back.svg'

interface GameBoardProps {
  items: CS2Item[]
}

function GameBoardSkeleton({ cols = 4, rows = 4 }: { cols?: number; rows?: number }) {
  return (
    <div className="mx-auto w-full max-w-2xl animate-pulse" aria-hidden="true">
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
        {Array.from({ length: cols * rows }).map((_, i) => (
          <div
            key={i}
            className="aspect-square rounded-xl bg-slate-800/80 border border-slate-700/50"
          />
        ))}
      </div>
    </div>
  )
}

export function GameBoard({ items }: GameBoardProps) {
  const { state, startGame, handleTileClick, pauseGame, resumeGame, resetGame } = useGameContext()
  const { session } = state
  const { playFlip, playMatch, isMuted, toggleMute } = useSound()
  const router = useRouter()
  const mounted = useMounted()
  const [showMenu, setShowMenu] = useState(
    () => !!state.session && state.session.status === 'paused'
  )

  useTimer()

  const handleStart = useCallback(
    (difficulty: Difficulty, seed: string) => {
      setShowMenu(false)
      startGame({ difficulty, seed, cols: 0, rows: 0 }, items)
    },
    [startGame, items]
  )

  const handleRestore = useCallback(() => {
    setShowMenu(false)
    resumeGame()
  }, [resumeGame])

  const handleNewGame = useCallback(() => {
    setShowMenu(false)
    startGame({ difficulty: 'medium', seed: '', cols: 0, rows: 0 }, items)
  }, [startGame, items])

  const handleViewHistory = useCallback(() => {
    resetGame()
    router.push('/history')
  }, [resetGame, router])

  const handleBackToMenu = useCallback(() => {
    pauseGame()
    setShowMenu(true)
  }, [pauseGame])

  if (!mounted) return <GameBoardSkeleton />

  if (!session || session.status === 'idle' || showMenu) {
    return (
      <GameControls
        items={items}
        savedSession={session?.status === 'paused' ? session : null}
        onStart={handleStart}
        onRestore={handleRestore}
      />
    )
  }

  if (session.status === 'complete') {
    return (
      <GameOver
        session={session}
        onNewGame={handleNewGame}
        onViewHistory={handleViewHistory}
        onBack={resetGame}
      />
    )
  }

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <GameHUD
        session={session}
        onPause={pauseGame}
        onResume={resumeGame}
        isMuted={isMuted}
        onToggleMute={toggleMute}
      />

      <div className="relative w-full">
        <GameCanvas
          tiles={session.tiles}
          difficulty={session.config.difficulty}
          onTileClick={handleTileClick}
          onFlipSound={playFlip}
          onMatchSound={playMatch}
        />

        {session.status === 'paused' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-xl bg-slate-900/80 backdrop-blur-sm">
            <span className="flex items-center gap-2 text-2xl font-black text-slate-100">
              <PauseIcon width={20} height={20} />
              Paused
            </span>
            <Button
              variant="ghost"
              onClick={handleBackToMenu}
              className="flex items-center gap-1.5"
            >
              <BackIcon width={15} height={15} />
              Back to menu
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
