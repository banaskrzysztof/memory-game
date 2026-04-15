import type { Metadata } from 'next'
import { GameProvider } from '@/context/GameContext'
import './globals.css'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: 'Memory Game',
  description: 'Memory game with CS2 items',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <GameProvider>{children}</GameProvider>
      </body>
    </html>
  )
}
