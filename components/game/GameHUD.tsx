'use client'

import { formatDuration } from '@/lib/gameEngine'
import { DIFFICULTY_CONFIG } from '@/constants/game'
import type { GameSession } from '@/types/game'
import { DifficultyBadge } from '@/components/ui/DifficultyBadge'
import { Button } from '@/components/ui/Button'
import PlayIcon from '@/assets/play.svg'
import PauseIcon from '@/assets/pause.svg'
import SoundIcon from '@/assets/sound.svg'
import MuteIcon from '@/assets/mute.svg'

interface GameHUDProps {
  session: GameSession
  onPause: () => void
  onResume: () => void
  isMuted: boolean
  onToggleMute: () => void
}

export function GameHUD({ session, onPause, onResume, isMuted, onToggleMute }: GameHUDProps) {
  const { moves, elapsed, status, config, streak } = session
  const { pairs } = DIFFICULTY_CONFIG[config.difficulty]
  const matchedCount = session.tiles.filter((t) => t.isMatched).length / 2

  return (
    <div className="flex w-full max-w-2xl items-center justify-between gap-3 rounded-xl border border-slate-700 bg-slate-800/60 px-4 py-3 backdrop-blur-sm">
      <div className="flex items-center gap-5">
        <Stat label="Moves" value={String(moves)} />
        <Stat label="Time" value={formatDuration(elapsed)} mono />
        <Stat label="Pairs" value={`${matchedCount}/${pairs}`} />
        {streak >= 2 && <StreakStat streak={streak} />}
      </div>

      <div className="flex items-center gap-2">
        <span className="hidden sm:block">
          <DifficultyBadge difficulty={config.difficulty} />
        </span>
        <Button
          variant="secondary"
          size="md"
          onClick={onToggleMute}
          aria-label={isMuted ? 'Unmute' : 'Mute'}
          className="flex items-center"
        >
          {isMuted ? <MuteIcon width={16} height={16} /> : <SoundIcon width={16} height={16} />}
        </Button>
        <Button
          variant="primary"
          size="md"
          onClick={status === 'playing' ? onPause : onResume}
          aria-label={status === 'playing' ? 'Pause game' : 'Resume game'}
          className="flex items-center gap-1.5"
        >
          {status === 'playing' ? (
            <>
              <PauseIcon width={16} height={16} />
              <span className="hidden sm:inline">Pause</span>
            </>
          ) : (
            <>
              <PlayIcon width={16} height={16} />
              <span className="hidden sm:inline">Resume</span>
            </>
          )}
        </Button>
      </div>
    </div>
  )
}

interface StatProps {
  label: string
  value: string
  mono?: boolean
}

function Stat({ label, value, mono }: StatProps) {
  return (
    <div className="flex flex-col items-center min-w-12">
      <span className="text-[10px] uppercase tracking-widest text-slate-500">{label}</span>
      <span className={`text-lg font-bold text-slate-100 ${mono ? 'font-mono tabular-nums' : ''}`}>
        {value}
      </span>
    </div>
  )
}

function StreakStat({ streak }: { streak: number }) {
  return (
    <div className="flex flex-col items-center min-w-12 animate-in fade-in duration-300">
      <span className="flex items-center gap-0.5 text-[10px] uppercase tracking-widest text-orange-400">
        Streak
      </span>
      <span className="text-lg font-bold text-orange-400 tabular-nums">{streak}</span>
    </div>
  )
}
