import { render, screen } from '@testing-library/react'
import { DifficultyBadge } from '@/components/ui/DifficultyBadge'

describe('DifficultyBadge', () => {
  it.each([
    ['easy', 'Easy'],
    ['medium', 'Medium'],
    ['hard', 'Hard'],
    ['expert', 'Expert'],
  ] as const)('renders label for %s', (difficulty, label) => {
    render(<DifficultyBadge difficulty={difficulty} />)
    expect(screen.getByText(label)).toBeInTheDocument()
  })
})
