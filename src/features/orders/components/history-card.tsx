import { format, parseISO } from 'date-fns'
import { Clock } from 'lucide-react'
import { formatXof } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { type Order } from '../schemas'
import { PlaceTile } from './place-tile'

/** Carte compacte d'une commande terminée : lecture seule, aucune action. */
export function HistoryCard({ order }: { order: Order }) {
  const cancelled = order.orderStatus === 'CANCELLED'

  return (
    <article
      data-testid={`history-${order.orderNumber}`}
      className={cn(
        'flex gap-3 rounded-xl border bg-card p-3.5 shadow-xs',
        cancelled && 'bg-muted/40'
      )}
    >
      <PlaceTile order={order} />
      <div className='min-w-0 flex-1 space-y-1.5'>
        <div className='flex items-center justify-between gap-2'>
          <span className='rounded-md bg-muted px-2 py-0.5 text-xs font-semibold'>
            n°{order.orderNumber}
          </span>
          <span className='flex items-center gap-1 text-xs text-muted-foreground'>
            <Clock className='size-3.5' aria-hidden='true' />
            {format(parseISO(order.createdAt), 'HH:mm')}
          </span>
        </div>
        <p
          className={cn(
            'text-sm leading-snug',
            cancelled && 'text-muted-foreground line-through'
          )}
        >
          {order.lines
            .map((line) => `${line.quantity} × ${line.dishName}`)
            .join(', ')}
        </p>
        <div className='flex items-center justify-between gap-2 pt-0.5'>
          <span
            className={cn(
              'font-semibold tabular-nums',
              cancelled && 'text-muted-foreground'
            )}
          >
            {formatXof(order.totalAmount)}
          </span>
          {cancelled ? (
            <Badge variant='destructive' className='px-2 py-0.5 text-xs'>
              Annulée
            </Badge>
          ) : (
            <Badge
              variant='outline'
              className='border-emerald-500/40 px-2 py-0.5 text-xs text-emerald-700 dark:text-emerald-400'
            >
              Payée
            </Badge>
          )}
        </div>
      </div>
    </article>
  )
}
