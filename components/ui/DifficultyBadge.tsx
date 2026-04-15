import { clsx } from 'clsx'
import { DIFFICULTY_CONFIG, DIFFICULTY_COLORS } from '@/constants/game'
import type { Difficulty } from '@/types/game'

interface DifficultyBadgeProps {
  difficulty: Difficulty
}

export function DifficultyBadge({ difficulty }: DifficultyBadgeProps) {
  return (
    <span
      className={clsx(
        'rounded-full border px-2.5 py-1 text-xs font-medium',
        DIFFICULTY_COLORS[difficulty]
      )}
    >
      {DIFFICULTY_CONFIG[difficulty].label}
    </span>
  )
}
