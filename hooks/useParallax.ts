'use client'

import { useEffect, useRef, useState } from 'react'

export interface ParallaxOffset {
  x: number
  y: number
}

const MAX_OFFSET = 8

export function useParallax(enabled = true): ParallaxOffset {
  const [offset, setOffset] = useState<ParallaxOffset>({ x: 0, y: 0 })
  const mouseRef = useRef({ x: 0, y: 0 })
  const orientationRef = useRef<{ gamma: number; beta: number } | null>(null)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    if (!enabled) return

    const isMobile = /Mobi|Android/i.test(navigator.userAgent)

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY }
    }

    const handleOrientation = (e: DeviceOrientationEvent) => {
      orientationRef.current = {
        gamma: e.gamma ?? 0,
        beta: e.beta ?? 0,
      }
    }

    const update = () => {
      if (isMobile && orientationRef.current) {
        const g = Math.max(-45, Math.min(45, orientationRef.current.gamma))
        const b = Math.max(-45, Math.min(45, orientationRef.current.beta - 30))

        setOffset({
          x: (g / 45) * MAX_OFFSET,
          y: (b / 45) * MAX_OFFSET,
        })
      } else {
        const cx = window.innerWidth / 2
        const cy = window.innerHeight / 2
        const rx = (mouseRef.current.x - cx) / cx
        const ry = (mouseRef.current.y - cy) / cy

        setOffset({
          x: rx * MAX_OFFSET,
          y: ry * MAX_OFFSET,
        })
      }

      rafRef.current = requestAnimationFrame(update)
    }

    if (isMobile) {
      window.addEventListener('deviceorientation', handleOrientation, { passive: true })
    } else {
      window.addEventListener('mousemove', handleMouseMove, { passive: true })
    }

    rafRef.current = requestAnimationFrame(update)

    return () => {
      if (isMobile) {
        window.removeEventListener('deviceorientation', handleOrientation)
      } else {
        window.removeEventListener('mousemove', handleMouseMove)
      }

      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
      }
    }
  }, [enabled])

  return enabled ? offset : { x: 0, y: 0 }
}
