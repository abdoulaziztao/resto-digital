import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { describeTrend, type TrendTone } from '../domain'

const TONE_STYLES: Record<Exclude<TrendTone, 'none'>, string> = {
  up: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
  down: 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300',
  flat: 'bg-muted text-muted-foreground',
}

const TONE_ICONS = { up: ArrowUpRight, down: ArrowDownRight, flat: Minus }

export function TrendBadge({ percent }: { percent: number | null }) {
  const { label, tone } = describeTrend(percent)
  if (tone === 'none') return null
  const Icon = TONE_ICONS[tone]

  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap',
        TONE_STYLES[tone]
      )}
    >
      <Icon className='size-3.5' aria-hidden='true' />
      {label}
    </span>
  )
}
