'use client'

import { useRef, useCallback, useState } from 'react'

interface SoundHook {
  playFlip: () => void
  playMatch: () => void
  isMuted: boolean
  toggleMute: () => void
}

export function useSound(): SoundHook {
  const ctxRef = useRef<AudioContext | null>(null)
  const isMutedRef = useRef(false)
  const [isMuted, setIsMuted] = useState(false)

  function getCtx(): AudioContext {
    if (!ctxRef.current) {
      ctxRef.current = new AudioContext()
    }
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch((err) => {
        console.error('[useSound] Failed to resume AudioContext:', err)
      })
    }
    return ctxRef.current
  }

  function createVoice(ctx: AudioContext) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    return { osc, gain }
  }

  const toggleMute = useCallback(() => {
    isMutedRef.current = !isMutedRef.current
    setIsMuted(isMutedRef.current)
  }, [])

  const playFlip = useCallback(() => {
    if (isMutedRef.current) return
    try {
      const ctx = getCtx()
      const { osc, gain } = createVoice(ctx)
      osc.type = 'sine'
      osc.frequency.setValueAtTime(440, ctx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.1)
      gain.gain.setValueAtTime(0.15, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2)
      osc.start(ctx.currentTime)
      osc.stop(ctx.currentTime + 0.2)
    } catch (err) {
      console.error('[useSound] playFlip failed:', err)
    }
  }, [])

  const playMatch = useCallback(() => {
    if (isMutedRef.current) return
    try {
      const ctx = getCtx()
      const notes = [523.25, 659.25, 783.99]
      notes.forEach((freq, i) => {
        const { osc, gain } = createVoice(ctx)
        const start = ctx.currentTime + i * 0.1
        osc.type = 'triangle'
        osc.frequency.setValueAtTime(freq, start)
        gain.gain.setValueAtTime(0.2, start)
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35)
        osc.start(start)
        osc.stop(start + 0.35)
      })
    } catch (err) {
      console.error('[useSound] playMatch failed:', err)
    }
  }, [])

  return { playFlip, playMatch, isMuted, toggleMute }
}
