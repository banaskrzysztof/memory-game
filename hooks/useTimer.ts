'use client'

import { useEffect, useRef } from 'react'
import { useGameContext } from '@/context/GameContext'

export function useTimer(): void {
  const { state, tick } = useGameContext()
  const status = state.session?.status
  const lastRef = useRef<number | null>(null)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    if (status !== 'playing') {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
      lastRef.current = null
      return
    }

    const loop = (now: number) => {
      if (lastRef.current !== null) {
        tick(now - lastRef.current)
      }
      lastRef.current = now
      rafRef.current = requestAnimationFrame(loop)
    }

    rafRef.current = requestAnimationFrame(loop)

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }
  }, [status, tick])
}
