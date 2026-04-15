'use client'

import { useMounted } from '@/hooks/useMounted'
import { HistoryTable } from './HistoryTable'
import { useGameContext } from '@/context/GameContext'

function HistoryTableSkeleton() {
  return (
    <div className="space-y-4 animate-pulse" aria-hidden="true">
      <div className="flex items-center justify-between">
        <div className="h-4 w-28 rounded-md bg-slate-700/60" />
        <div className="h-7 w-28 rounded-lg bg-slate-700/60" />
      </div>
      <div className="space-y-2 sm:hidden">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-slate-700 bg-slate-800/60 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="h-5 w-16 rounded-full bg-slate-700/60" />
              <div className="h-4 w-24 rounded-md bg-slate-700/40" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {Array.from({ length: 3 }).map((_, j) => (
                <div key={j} className="space-y-1">
                  <div className="h-2.5 w-10 rounded bg-slate-700/40" />
                  <div className="h-4 w-14 rounded bg-slate-700/60" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="hidden overflow-hidden rounded-xl border border-slate-700 sm:block">
        <div className="border-b border-slate-700 bg-slate-800/80 px-4 py-3 flex gap-6">
          {[8, 20, 12, 16, 12, 20].map((w, i) => (
            <div key={i} className={`h-3 w-${w} rounded bg-slate-700/60`} />
          ))}
        </div>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="border-b border-slate-700/50 px-4 py-3 flex gap-6 items-center">
            <div className="h-3 w-4 rounded bg-slate-700/40" />
            <div className="h-5 w-16 rounded-full bg-slate-700/60" />
            <div className="h-3 w-10 rounded bg-slate-700/40" />
            <div className="h-3 w-14 rounded bg-slate-700/40" />
            <div className="h-3 w-12 rounded bg-slate-700/40" />
            <div className="h-3 w-24 rounded bg-slate-700/40" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function HistoryClientPage() {
  const { state, clearHistory } = useGameContext()
  const mounted = useMounted()

  if (!mounted) return <HistoryTableSkeleton />

  return <HistoryTable history={state.history} onClear={clearHistory} />
}
