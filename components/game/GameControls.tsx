'use client'

import { useState } from 'react'
import type { Difficulty, CS2Item, GameSession } from '@/types/game'
import { DifficultySelector } from '@/components/ui/DifficultySelector'
import { SeedInput } from '@/components/game/SeedInput'
import { Button, LinkButton } from '@/components/ui/Button'
import { DIFFICULTY_CONFIG } from '@/constants/game'
import { useMounted } from '@/hooks/useMounted'

interface GameControlsProps {
  items: CS2Item[]
  savedSession: GameSession | null
  onStart: (difficulty: Difficulty, seed: string) => void
  onRestore: () => void
}

function GameControlsSkeleton() {
  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 animate-pulse" aria-hidden="true">
      <div className="h-14 rounded-lg bg-orange-500/5 border border-orange-500/10" />
      <div className="grid grid-cols-4 gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-10 rounded-xl bg-slate-700/60" />
        ))}
      </div>
      <div className="h-12 rounded-xl bg-slate-700/60" />
    </div>
  )
}

export function GameControls({ items, savedSession, onStart, onRestore }: GameControlsProps) {
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const [seed, setSeed] = useState('')
  const mounted = useMounted()

  const handleStart = () => {
    const finalSeed = seed.trim() || Math.random().toString(36).slice(2, 10).toUpperCase()
    onStart(difficulty, finalSeed)
  }

  if (!mounted) return <GameControlsSkeleton />

  return (
    <div className="mx-auto w-full max-w-lg space-y-6 rounded-2xl border border-slate-700 bg-slate-800/60 p-6 backdrop-blur-sm">
      <div className="text-center">
        <h1 className="text-3xl font-black tracking-tight text-slate-100">Memory Game</h1>
        <p className="mt-1 text-sm text-slate-400">Find matching pairs of CS2 items</p>
      </div>

      {savedSession?.status === 'paused' && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-orange-500/30 bg-orange-500/10 px-4 py-3">
          <div>
            <p className="text-sm font-medium text-orange-400">Unfinished game found</p>
            <p className="text-xs text-orange-400/70">
              {DIFFICULTY_CONFIG[savedSession.config.difficulty].label} · {savedSession.moves} moves
            </p>
          </div>
          <Button variant="warning" size="sm" onClick={onRestore} className="shrink-0">
            Continue
          </Button>
        </div>
      )}

      <DifficultySelector value={difficulty} onChange={setDifficulty} />
      <SeedInput value={seed} onChange={setSeed} />

      <p className="text-center text-xs text-slate-500">
        {DIFFICULTY_CONFIG[difficulty].pairs * 2} tiles · {DIFFICULTY_CONFIG[difficulty].pairs}{' '}
        pairs · {items.length} items available
      </p>

      <div className="flex gap-3">
        <Button variant="primary" className="flex-1" onClick={handleStart}>
          New Game
        </Button>
        <LinkButton variant="secondary" className="flex-1" href="/history">
          History
        </LinkButton>
      </div>
    </div>
  )
}
