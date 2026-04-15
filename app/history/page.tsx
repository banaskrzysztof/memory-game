import { HistoryClientPage } from '@/components/history/HistoryClientPage'
import { LinkButton } from '@/components/ui/Button'
import BackIcon from '@/assets/back.svg'

export default function HistoryPage() {
  return (
    <main className="mx-auto min-h-dvh max-w-3xl px-4 py-8">
      <div className="mb-6 flex flex-col gap-4">
        <LinkButton href="/" variant="ghost" className="flex items-center gap-1.5 self-start">
          <BackIcon width={15} height={15} />
          Back to menu
        </LinkButton>
        <h1 className="text-xl font-black text-slate-100">Game History</h1>
      </div>
      <HistoryClientPage />
    </main>
  )
}
