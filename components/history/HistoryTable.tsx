'use client'

import { formatDuration } from '@/lib/gameEngine'
import { DifficultyBadge } from '@/components/ui/DifficultyBadge'
import { Button } from '@/components/ui/Button'
import type { GameHistoryEntry } from '@/types/game'
import type { ReactNode } from 'react'
import GamepadIcon from '@/assets/gamepad.svg'

interface HistoryTableProps {
  history: GameHistoryEntry[]
  onClear: () => void
}

export function HistoryTable({ history, onClear }: HistoryTableProps) {
  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <GamepadIcon width={48} height={48} className="text-slate-600" />
        <p className="text-slate-400">No completed games yet.</p>
        <p className="text-sm text-slate-500">Finish a game to see your stats here.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">
          {history.length} game{history.length !== 1 ? 's' : ''} completed
        </p>
        <Button variant="danger" size="sm" onClick={onClear}>
          Clear history
        </Button>
      </div>

      <ul className="space-y-2 sm:hidden" role="list">
        {history.map((entry) => (
          <li key={entry.id} className="rounded-xl border border-slate-700 bg-slate-800/60 p-4">
            <div className="mb-2 flex items-center justify-between">
              <DifficultyBadge difficulty={entry.difficulty} />
              <span className="text-xs text-slate-500">{formatDate(entry.completedAt)}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <MiniStat label="Moves" value={String(entry.moves)} />
              <MiniStat label="Time" value={formatDuration(entry.duration)} mono />
              <MiniStat label="Seed" value={entry.seed} small />
            </div>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-hidden rounded-xl border border-slate-700 sm:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700 bg-slate-800/80 text-xs uppercase tracking-widest text-slate-500">
              <Th>#</Th>
              <Th>Difficulty</Th>
              <Th>Moves</Th>
              <Th>Time</Th>
              <Th>Seed</Th>
              <Th>Date</Th>
            </tr>
          </thead>
          <tbody>
            {history.map((entry, i) => (
              <tr
                key={entry.id}
                className="border-b border-slate-700/50 text-slate-300 transition-colors hover:bg-slate-800/40"
              >
                <Td>{i + 1}</Td>
                <Td>
                  <DifficultyBadge difficulty={entry.difficulty} />
                </Td>
                <Td className="tabular-nums">{entry.moves}</Td>
                <Td className="tabular-nums">{formatDuration(entry.duration)}</Td>
                <Td className="font-mono text-xs text-slate-400">{entry.seed}</Td>
                <Td className="text-slate-500">{formatDate(entry.completedAt)}</Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function Th({ children }: { children: ReactNode }) {
  return <th className="px-4 py-3 text-left font-medium">{children}</th>
}

function Td({ children, className }: { children: ReactNode; className?: string }) {
  return <td className={`px-4 py-3 ${className ?? ''}`}>{children}</td>
}

interface MiniStatProps {
  label: string
  value: string
  mono?: boolean
  small?: boolean
}

function MiniStat({ label, value, mono, small }: MiniStatProps) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-widest text-slate-500">{label}</div>
      <div
        className={`font-medium text-slate-200 ${small ? 'truncate text-xs' : 'text-sm'} ${mono ? 'tabular-nums' : ''}`}
      >
        {value}
      </div>
    </div>
  )
}
