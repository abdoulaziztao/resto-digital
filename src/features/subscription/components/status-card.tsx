import { CircleCheck, TriangleAlert, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { type StatusSummary } from '../domain'

const TONES = {
  success: {
    icon: CircleCheck,
    className:
      'border-emerald-500/30 bg-emerald-500/5 text-emerald-700 dark:text-emerald-400',
  },
  warning: {
    icon: TriangleAlert,
    className:
      'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300',
  },
  danger: {
    icon: XCircle,
    className: 'border-destructive/40 bg-destructive/5 text-destructive',
  },
} as const

export function StatusCard({ summary }: { summary: StatusSummary }) {
  const { icon: Icon, className } = TONES[summary.tone]
  return (
    <section
      className={cn('flex gap-3 rounded-xl border p-4', className)}
      aria-label='État de l’abonnement'
    >
      <Icon className='mt-0.5 size-5 shrink-0' />
      <div>
        <h2 className='font-semibold'>{summary.title}</h2>
        <p className='text-sm text-foreground/80'>{summary.detail}</p>
      </div>
    </section>
  )
}
