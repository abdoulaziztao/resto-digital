import { formatXof } from '@/lib/format'
import { Skeleton } from '@/components/ui/skeleton'
import { type DaySummary } from '../domain'

interface HistorySummaryProps {
  summary: DaySummary | undefined
}

/** Les quatre chiffres de la journée ; des squelettes tant que les données arrivent. */
export function HistorySummary({ summary }: HistorySummaryProps) {
  const stats = [
    { label: 'Commandes', value: summary && String(summary.completed) },
    {
      label: "Chiffre d'affaires",
      value: summary && formatXof(summary.revenue),
    },
    {
      label: 'Panier moyen',
      value: summary && formatXof(summary.averageBasket),
    },
    { label: 'Annulées', value: summary && String(summary.cancelled) },
  ]

  return (
    <dl className='grid grid-cols-2 gap-3 @3xl:grid-cols-4'>
      {stats.map((stat) => (
        <div key={stat.label} className='rounded-xl border bg-card p-4'>
          <dt className='text-sm text-muted-foreground'>{stat.label}</dt>
          <dd className='mt-1 font-display text-2xl leading-tight font-bold tabular-nums'>
            {stat.value ?? <Skeleton className='mt-2 h-6 w-24' />}
          </dd>
        </div>
      ))}
    </dl>
  )
}
