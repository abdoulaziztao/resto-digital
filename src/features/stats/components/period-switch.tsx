import { cn } from '@/lib/utils'
import { PERIODS } from '../domain'
import { type StatsPeriod } from '../schemas'

interface PeriodSwitchProps {
  value: StatsPeriod
  onChange: (period: StatsPeriod) => void
}

/** Choix de la période : même apparence que la bascule En cours / Terminées. */
export function PeriodSwitch({ value, onChange }: PeriodSwitchProps) {
  return (
    <div
      role='group'
      aria-label='Période'
      className='inline-flex gap-1 rounded-xl bg-muted p-1'
    >
      {PERIODS.map((period) => (
        <button
          key={period.value}
          type='button'
          aria-pressed={value === period.value}
          onClick={() => onChange(period.value)}
          className={cn(
            'min-h-11 rounded-lg px-5 text-sm font-semibold text-muted-foreground transition-colors pointer-coarse:min-h-12',
            value === period.value && 'bg-background text-foreground shadow-xs'
          )}
        >
          {period.label}
        </button>
      ))}
    </div>
  )
}
