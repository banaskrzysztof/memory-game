'use client'

import { clsx } from 'clsx'
import { DIFFICULTY_CONFIG } from '@/constants/game'
import type { Difficulty } from '@/types/game'

interface DifficultySelectorProps {
  value: Difficulty
  onChange: (d: Difficulty) => void
}

export function DifficultySelector({ value, onChange }: DifficultySelectorProps) {
  return (
    <fieldset>
      <legend className="mb-2 text-xs uppercase tracking-widest text-slate-400">Difficulty</legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {(
          Object.entries(DIFFICULTY_CONFIG) as [
            Difficulty,
            (typeof DIFFICULTY_CONFIG)[Difficulty],
          ][]
        ).map(([key, { label, pairs }]) => (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            className={clsx(
              'flex cursor-pointer flex-col items-center rounded-xl border px-3 py-2.5 transition-all duration-150',
              value === key
                ? 'border-purple-500/60 bg-purple-600/20 text-slate-100'
                : 'border-slate-700 bg-slate-800/60 text-slate-400 hover:border-slate-600 hover:text-slate-300'
            )}
          >
            <span className="text-sm font-semibold">{label}</span>
            <span className="text-xs opacity-60">{pairs} pairs</span>
          </button>
        ))}
      </div>
    </fieldset>
  )
}
