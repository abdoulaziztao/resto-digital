import { Medal, Trophy } from 'lucide-react'
import { formatXof } from '@/lib/format'
import { cn } from '@/lib/utils'
import { type DishStat } from '../schemas'

const PODIUM_MEDALS = [
  { label: '2e', color: 'text-slate-400' },
  { label: '3e', color: 'text-amber-700' },
]

/** Podium des plats les plus vendus : le n°1 en grand sur fond vert, les deux suivants dessous. */
export function TrophyCard({ dishes }: { dishes: DishStat[] }) {
  const [winner, ...others] = dishes.slice(0, 3)

  if (!winner) {
    return (
      <p className='rounded-xl border border-dashed p-8 text-center text-muted-foreground'>
        Le plat champion apparaîtra dès les premières commandes.
      </p>
    )
  }

  return (
    <div className='space-y-3'>
      <div className='relative overflow-hidden rounded-2xl bg-brand-ink p-5 text-white'>
        <Trophy
          aria-hidden='true'
          className='absolute -end-4 -top-4 size-40 rotate-12 text-brand-saffron/15'
        />
        <div className='relative flex items-center gap-4'>
          <div className='grid size-16 shrink-0 place-items-center rounded-2xl bg-brand-saffron text-brand-ink'>
            <Trophy className='size-9' aria-hidden='true' />
          </div>
          <div className='min-w-0'>
            <p className='text-sm text-white/70'>Plat champion</p>
            <p className='truncate font-display text-2xl leading-tight font-bold'>
              {winner.name}
            </p>
            <p className='mt-0.5 text-sm text-brand-saffron'>
              {winner.quantity} vendu{winner.quantity > 1 ? 's' : ''} ·{' '}
              {formatXof(winner.revenue)}
            </p>
          </div>
        </div>
      </div>

      {others.length > 0 && (
        <ol className='grid gap-3 @xl:grid-cols-2'>
          {others.map((dish, index) => (
            <li
              key={dish.dishId}
              className='flex items-center gap-3 rounded-xl border bg-card p-3'
            >
              <Medal
                className={cn('size-8 shrink-0', PODIUM_MEDALS[index].color)}
                aria-hidden='true'
              />
              <div className='min-w-0'>
                <p className='truncate font-semibold'>
                  <span className='sr-only'>
                    {PODIUM_MEDALS[index].label} :{' '}
                  </span>
                  {dish.name}
                </p>
                <p className='text-sm text-muted-foreground'>
                  {dish.quantity} vendu{dish.quantity > 1 ? 's' : ''} ·{' '}
                  {formatXof(dish.revenue)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
