import { clsx } from 'clsx'
import Link from 'next/link'
import type { ButtonHTMLAttributes, ComponentProps } from 'react'

const VARIANTS = {
  primary:
    'rounded-xl bg-purple-600 font-bold text-white hover:bg-purple-500 hover:shadow-lg hover:shadow-purple-500/25 active:scale-95',
  secondary:
    'rounded-xl border border-slate-600 bg-slate-700 font-bold text-slate-200 hover:border-slate-500 hover:bg-slate-600 active:scale-95',
  ghost: 'text-sm text-slate-400 hover:text-slate-200',
  danger:
    'rounded-lg border border-red-500/30 bg-red-500/10 font-medium text-red-400 hover:bg-red-500/20',
  warning:
    'rounded-lg border border-orange-500/40 bg-orange-500/10 font-medium text-orange-400 hover:bg-orange-500/20',
} as const

const SIZES = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'py-3',
} as const

type Variant = keyof typeof VARIANTS
type Size = keyof typeof SIZES

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
}

export function Button({ variant = 'primary', size = 'lg', className, ...props }: ButtonProps) {
  return (
    <button
      className={clsx(
        'cursor-pointer transition-all duration-150',
        VARIANTS[variant],
        variant !== 'ghost' && SIZES[size],
        className
      )}
      {...props}
    />
  )
}

interface LinkButtonProps extends ComponentProps<typeof Link> {
  variant?: Variant
  size?: Size
}

export function LinkButton({
  variant = 'primary',
  size = 'lg',
  className,
  ...props
}: LinkButtonProps) {
  return (
    <Link
      className={clsx(
        'flex cursor-pointer items-center justify-center transition-all duration-150',
        VARIANTS[variant],
        variant !== 'ghost' && SIZES[size],
        className
      )}
      {...props}
    />
  )
}
