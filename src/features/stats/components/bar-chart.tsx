import { cn } from '@/lib/utils'

interface Bar {
  label: string
  value: number
}

interface BarChartProps {
  bars: Bar[]
  /** « commande » / « commandes » : pour la lecture au clavier et aux lecteurs d'écran */
  unit?: string
  className?: string
}

/** Histogramme léger en CSS (aucune bibliothèque) ; la barre la plus haute ressort en couleur de marque. */
export function BarChart({
  bars,
  unit = 'commande',
  className,
}: BarChartProps) {
  const max = Math.max(...bars.map((bar) => bar.value), 0)

  return (
    <ul className={cn('flex h-44 items-end gap-1.5', className)}>
      {bars.map((bar) => {
        const isPeak = max > 0 && bar.value === max
        return (
          <li
            key={bar.label}
            className='flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5'
            aria-label={`${bar.label} : ${bar.value} ${unit}${bar.value > 1 ? 's' : ''}`}
          >
            <span className='text-xs font-semibold tabular-nums'>
              {bar.value > 0 ? bar.value : ''}
            </span>
            <div
              className={cn(
                'w-full min-w-1 rounded-t-md transition-[height]',
                isPeak ? 'bg-brand-saffron' : 'bg-primary/25'
              )}
              // Une barre vide garde 2 px pour que l'axe reste lisible
              style={{
                height: `${max === 0 ? 0 : Math.max((bar.value / max) * 100, 2)}%`,
              }}
            />
            <span className='text-[11px] text-muted-foreground'>
              {bar.label}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
