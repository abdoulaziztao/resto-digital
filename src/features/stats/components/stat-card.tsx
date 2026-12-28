import { type ReactNode } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { TrendBadge } from './trend-badge'

interface StatCardProps {
  label: string
  /** undefined tant que les données arrivent */
  value: ReactNode | undefined
  /** Évolution en % ; omis pour les chiffres sans comparaison */
  trend?: number | null
  /** « par rapport à hier » */
  versus?: string
}

export function StatCard({ label, value, trend, versus }: StatCardProps) {
  return (
    <div className='rounded-xl border bg-card p-4'>
      <p className='text-sm text-muted-foreground'>{label}</p>
      <div className='mt-1 font-display text-2xl leading-tight font-bold tabular-nums'>
        {value ?? <Skeleton className='mt-2 h-6 w-28' />}
      </div>
      {trend !== undefined && trend !== null && (
        <p className='mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground'>
          <TrendBadge percent={trend} />
          {versus && <span>par rapport à {versus}</span>}
        </p>
      )}
    </div>
  )
}
