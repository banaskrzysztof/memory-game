import { Suspense } from 'react'
import { fetchCS2Items } from '@/services/cs2Api'
import { GameBoard } from '@/components/game/GameBoard'

export default async function HomePage() {
  const items = await fetchCS2Items()

  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col items-center gap-6 px-4 py-8">
      <Suspense fallback={<BoardSkeleton />}>
        <GameBoard items={items} />
      </Suspense>
    </main>
  )
}

function BoardSkeleton() {
  return (
    <div className="w-full animate-pulse space-y-4">
      <div className="mx-auto h-10 w-48 rounded-xl bg-slate-800" />
      <div className="aspect-4/3 w-full rounded-xl bg-slate-800" />
    </div>
  )
}
