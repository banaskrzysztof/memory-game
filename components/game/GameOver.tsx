'use client'

import { type RefObject, useEffect, useRef } from 'react'
import { formatDuration } from '@/lib/gameEngine'
import { DIFFICULTY_CONFIG } from '@/constants/game'
import type { GameSession } from '@/types/game'
import { Button } from '@/components/ui/Button'
import BackIcon from '@/assets/back.svg'
import CupIcon from '@/assets/cup.svg'

interface GameOverProps {
  session: GameSession
  onNewGame: () => void
  onViewHistory: () => void
  onBack: () => void
}

const CONFETTI_COLORS = ['#4b69ff', '#eb4b4b', '#e4ae39', '#d32ce6', '#4ade80', '#38bdf8']

const createParticle = (w: number, h: number) => ({
  x: Math.random() * w,
  y: Math.random() * h - h,
  r: Math.random() * 5 + 3,
  speed: Math.random() * 2.5 + 1,
  angle: Math.random() * Math.PI * 2,
  spin: (Math.random() - 0.5) * 0.15,
  color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)] ?? '#4b69ff',
})

function useConfetti(ref: RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight

    const particles = Array.from({ length: 90 }, () => createParticle(canvas.width, canvas.height))
    let raf: number

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      particles.forEach((p) => {
        p.y += p.speed
        p.angle += p.spin
        p.x += Math.sin(p.angle) * 1.2
        if (p.y > canvas.height) {
          p.y = -10
          p.x = Math.random() * canvas.width
        }
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = p.color
        ctx.fill()
      })
      raf = requestAnimationFrame(animate)
    }

    raf = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(raf)
  }, [ref])
}

export function GameOver({ session, onNewGame, onViewHistory, onBack }: GameOverProps) {
  const { moves, elapsed, config } = session
  const { label } = DIFFICULTY_CONFIG[config.difficulty]
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useConfetti(canvasRef)

  return (
    <div className="relative mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-slate-700 bg-slate-800/90 p-8 text-center backdrop-blur-sm">
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      />

      <div className="relative z-10 space-y-6">
        <Button variant="ghost" onClick={onBack} className="flex items-center gap-1.5">
          <BackIcon width={15} height={15} />
          Back to menu
        </Button>

        <span className="flex items-center justify-center">
          <CupIcon width={48} height={48} className="text-yellow-400" />
        </span>

        <div>
          <h2 className="text-2xl font-black text-slate-100">Congratulations!</h2>
          <p className="mt-1 text-sm text-slate-400">
            You completed <span className="font-semibold text-slate-200">{label}</span> difficulty
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <StatBox label="Moves" value={String(moves)} />
          <StatBox label="Time" value={formatDuration(elapsed)} mono />
          <StatBox label="Difficulty" value={label} />
          <StatBox label="Seed" value={config.seed} small />
        </div>

        <div className="flex gap-3">
          <Button variant="primary" className="flex-1" onClick={onNewGame}>
            New Game
          </Button>
          <Button variant="secondary" className="flex-1" onClick={onViewHistory}>
            History
          </Button>
        </div>
      </div>
    </div>
  )
}

interface StatBoxProps {
  label: string
  value: string
  mono?: boolean
  small?: boolean
}

function StatBox({ label, value, mono, small }: StatBoxProps) {
  return (
    <div className="rounded-lg border border-slate-700 bg-slate-900/60 p-3">
      <div className="text-xs uppercase tracking-widest text-slate-500">{label}</div>
      <div
        className={`mt-0.5 font-bold text-slate-100 ${small ? 'truncate text-sm' : 'text-xl'} ${mono ? 'font-mono tabular-nums' : ''}`}
      >
        {value}
      </div>
    </div>
  )
}
