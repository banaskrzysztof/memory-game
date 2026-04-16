'use client'

import { type MouseEvent, type TouchEvent, useCallback, useEffect, useRef } from 'react'
import type { Difficulty, Tile } from '@/types/game'
import { buildCanvasGradient, RARITY_CONFIG } from '@/lib/rarityConfig'
import { useParallax } from '@/hooks/useParallax'
import { DIFFICULTY_CONFIG } from '@/constants/game'
import { proxiedImageUrl } from '@/lib/imageProxy'
import { CANVAS_COLORS } from '@/constants/colors'

interface GameCanvasProps {
  tiles: Tile[]
  difficulty: Difficulty
  onTileClick: (index: number) => void
  onFlipSound: () => void
  onMatchSound: () => void
}

const CARD_GAP = 8
const CARD_RADIUS = 10
const LABEL_MIN_CARD_WIDTH = 72
const IMAGE_CACHE_MAX = 128

export function GameCanvas({
  tiles,
  difficulty,
  onTileClick,
  onFlipSound,
  onMatchSound,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imagesRef = useRef<Map<string, HTMLImageElement>>(new Map())
  const flipProgressRef = useRef<Map<number, number>>(new Map())
  const prevTilesRef = useRef<Tile[]>([])
  const rafRef = useRef<number | null>(null)
  const parallax = useParallax(true)
  const parallaxRef = useRef(parallax)
  const tilesRef = useRef<Tile[]>(tiles)

  const { cols: defaultCols } = DIFFICULTY_CONFIG[difficulty]
  const layoutRef = useRef({ cols: defaultCols, rows: 0, showLabel: true })

  useEffect(() => {
    tilesRef.current = tiles
  }, [tiles])

  useEffect(() => {
    parallaxRef.current = parallax
  }, [parallax])

  useEffect(() => {
    const activeUrls = new Set(tiles.map((t) => t.item.imageUrl))

    for (const key of imagesRef.current.keys()) {
      if (!activeUrls.has(key)) imagesRef.current.delete(key)
    }

    tiles.forEach((tile) => {
      if (!imagesRef.current.has(tile.item.imageUrl)) {
        if (imagesRef.current.size >= IMAGE_CACHE_MAX) {
          const oldest = imagesRef.current.keys().next().value
          if (oldest !== undefined) imagesRef.current.delete(oldest)
        }
        const img = new Image()
        img.src = proxiedImageUrl(tile.item.imageUrl, 128)
        imagesRef.current.set(tile.item.imageUrl, img)
      }
    })
  }, [tiles])

  useEffect(() => {
    tiles.forEach((tile, i) => {
      const prev = prevTilesRef.current[i]
      if (!prev) return
      if (!prev.isFlipped && tile.isFlipped && !tile.isMatched) {
        flipProgressRef.current.set(i, 0)
        onFlipSound()
      }
      if (!prev.isMatched && tile.isMatched) {
        onMatchSound()
      }
    })
    prevTilesRef.current = tiles
  }, [tiles, onFlipSound, onMatchSound])

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const currentTiles = tilesRef.current
    const { cols, rows, showLabel } = layoutRef.current
    const dpr = window.devicePixelRatio || 1
    const W = canvas.width / dpr
    const H = canvas.height / dpr
    const cellW = W / cols
    const cellH = H / rows
    const px = parallaxRef.current

    ctx.save()
    ctx.scale(dpr, dpr)
    ctx.clearRect(0, 0, W, H)
    ctx.fillStyle = CANVAS_COLORS.bg
    ctx.fillRect(0, 0, W, H)

    currentTiles.forEach((tile, index) => {
      const col = index % cols
      const row = Math.floor(index / cols)
      const baseX = col * cellW + CARD_GAP
      const baseY = row * cellH + CARD_GAP
      const cardW = cellW - CARD_GAP * 2
      const cardH = cellH - CARD_GAP * 2
      const depth = 1 + (index % 3) * 0.2

      const progress = flipProgressRef.current.get(index) ?? null
      let scaleX = 1
      if (progress !== null) {
        scaleX = Math.abs(Math.cos(progress * Math.PI))
        const next = progress + 0.06
        if (next >= 1) flipProgressRef.current.delete(index)
        else flipProgressRef.current.set(index, next)
      }

      ctx.save()
      ctx.translate(baseX + cardW / 2 + px.x * depth, baseY + cardH / 2 + px.y * depth)
      ctx.scale(scaleX, 1)

      const x = -cardW / 2
      const y = -cardH / 2

      ctx.beginPath()
      ctx.roundRect(x, y, cardW, cardH, CARD_RADIUS)

      if (tile.isFlipped || tile.isMatched) {
        ctx.fillStyle = buildCanvasGradient(ctx, x, y, cardW, cardH, tile.item.rarity)
        ctx.fill()

        ctx.strokeStyle = RARITY_CONFIG[tile.item.rarity].glow
        ctx.lineWidth = 1.5
        ctx.stroke()

        const img = imagesRef.current.get(tile.item.imageUrl)
        if (img?.complete && img.naturalWidth > 0) {
          ctx.save()
          ctx.clip()
          const imgSize = Math.min(cardW, cardH) * (showLabel ? 0.62 : 0.72)
          ctx.drawImage(
            img,
            x + (cardW - imgSize) / 2,
            y + (cardH - imgSize) / 2 + (showLabel ? -6 : 0),
            imgSize,
            imgSize
          )
          ctx.restore()
        }

        if (showLabel) {
          const fontSize = Math.max(9, Math.floor(cardW * 0.072))
          const maxLen = Math.floor(cardW / (fontSize * 0.6))
          const label =
            tile.item.name.length > maxLen
              ? tile.item.name.slice(0, maxLen - 1) + '…'
              : tile.item.name

          ctx.font = `600 ${fontSize}px Arial, sans-serif`
          ctx.fillStyle = CANVAS_COLORS.cardLabel
          ctx.textAlign = 'center'
          ctx.textBaseline = 'bottom'
          ctx.fillText(label, 0, cardH / 2 - 5)
        }

        if (tile.isMatched) {
          ctx.beginPath()
          ctx.roundRect(x, y, cardW, cardH, CARD_RADIUS)
          ctx.fillStyle = CANVAS_COLORS.cardMatchOverlay
          ctx.fill()
        }
      } else {
        ctx.fillStyle = CANVAS_COLORS.cardBack
        ctx.fill()

        ctx.strokeStyle = CANVAS_COLORS.cardBackBorder
        ctx.lineWidth = 1
        ctx.stroke()

        ctx.save()
        ctx.clip()
        ctx.strokeStyle = CANVAS_COLORS.cardBackGrid
        ctx.lineWidth = 0.5
        const step = 14
        for (let gx = x; gx < x + cardW; gx += step) {
          ctx.beginPath()
          ctx.moveTo(gx, y)
          ctx.lineTo(gx, y + cardH)
          ctx.stroke()
        }
        for (let gy = y; gy < y + cardH; gy += step) {
          ctx.beginPath()
          ctx.moveTo(x, gy)
          ctx.lineTo(x + cardW, gy)
          ctx.stroke()
        }
        ctx.restore()

        const logoSize = Math.min(cardW, cardH) * 0.32
        ctx.font = `bold ${logoSize}px Arial, sans-serif`
        ctx.fillStyle = CANVAS_COLORS.cardBackLogo
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText('???', 0, 0)
      }

      ctx.restore()
    })

    ctx.restore()
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const totalTiles = tiles.length

    const resize = () => {
      const parent = canvas.parentElement
      if (!parent) return

      const dpr = window.devicePixelRatio || 1
      const CW = Math.min(parent.clientWidth, 720)
      const availableH = window.innerHeight - 136

      let bestCols = defaultCols
      let bestCellSize = 0

      for (let c = 3; c <= defaultCols; c++) {
        const r = Math.ceil(totalTiles / c)
        const cellSize = Math.min(CW / c, availableH / r)
        if (cellSize > bestCellSize) {
          bestCellSize = cellSize
          bestCols = c
        }
      }

      const bestRows = Math.ceil(totalTiles / bestCols)
      const cellW = CW / bestCols
      const cardW = cellW - CARD_GAP * 2
      const cssH = Math.min(Math.round(cellW * bestRows), Math.floor(availableH))

      canvas.width = Math.round(CW * dpr)
      canvas.height = Math.round(cssH * dpr)
      canvas.style.width = `${CW}px`
      canvas.style.height = `${cssH}px`

      layoutRef.current = {
        cols: bestCols,
        rows: bestRows,
        showLabel: cardW >= LABEL_MIN_CARD_WIDTH,
      }
    }

    resize()

    const ro = new ResizeObserver(resize)
    if (canvas.parentElement) ro.observe(canvas.parentElement)
    window.addEventListener('resize', resize)

    return () => {
      ro.disconnect()
      window.removeEventListener('resize', resize)
    }
  }, [defaultCols, tiles.length])

  useEffect(() => {
    let running = true

    const animate = () => {
      if (!running) return
      draw()
      rafRef.current = requestAnimationFrame(animate)
    }

    void document.fonts.ready.then(() => {
      if (running) rafRef.current = requestAnimationFrame(animate)
    })

    return () => {
      running = false
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
  }, [draw])

  const getTileIndex = useCallback((clientX: number, clientY: number): number => {
    const canvas = canvasRef.current
    if (!canvas) return -1
    const { cols, rows } = layoutRef.current
    const rect = canvas.getBoundingClientRect()
    const cx = clientX - rect.left
    const cy = clientY - rect.top
    const col = Math.floor(cx / (rect.width / cols))
    const row = Math.floor(cy / (rect.height / rows))
    const index = row * cols + col
    return index >= 0 && index < tilesRef.current.length ? index : -1
  }, [])

  const handleClick = useCallback(
    (e: MouseEvent<HTMLCanvasElement>) => {
      const index = getTileIndex(e.clientX, e.clientY)
      if (index !== -1) onTileClick(index)
    },
    [getTileIndex, onTileClick]
  )

  const handleTouch = useCallback(
    (e: TouchEvent<HTMLCanvasElement>) => {
      const touch = e.changedTouches[0]
      if (!touch) return
      const index = getTileIndex(touch.clientX, touch.clientY)
      if (index !== -1) {
        e.preventDefault()
        onTileClick(index)
      }
    },
    [getTileIndex, onTileClick]
  )

  return (
    <canvas
      ref={canvasRef}
      onClick={handleClick}
      onTouchEnd={handleTouch}
      className="w-full cursor-pointer select-none rounded-xl"
      aria-label="Memory game board"
      role="grid"
    />
  )
}
