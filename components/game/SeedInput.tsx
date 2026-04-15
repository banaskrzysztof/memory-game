'use client'

import CubeIcon from '@/assets/cube.svg'

interface SeedInputProps {
  value: string
  onChange: (seed: string) => void
}

export function SeedInput({ value, onChange }: SeedInputProps) {
  const generateRandom = () => {
    onChange(Math.random().toString(36).slice(2, 10).toUpperCase())
  }

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor="seed-input" className="text-xs uppercase tracking-widest text-slate-400">
        Seed (optional)
      </label>
      <div className="flex gap-2">
        <input
          id="seed-input"
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="e.g. MEMORYGAME"
          maxLength={32}
          aria-describedby="seed-hint"
          className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200 placeholder-slate-600 outline-none transition-colors focus:border-purple-500"
        />
        <button
          type="button"
          onClick={generateRandom}
          title="Generate random seed"
          aria-label="Generate random seed"
          className="cursor-pointer rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 transition-colors hover:border-purple-500/50"
        >
          <CubeIcon width={20} height={20} />
        </button>
      </div>
      <p id="seed-hint" className="text-xs text-slate-500">
        Same seed = same tile layout — share it with friends
      </p>
    </div>
  )
}
