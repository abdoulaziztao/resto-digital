import { useState } from 'react'
import { Banknote, Clock, Loader2, StickyNote, X } from 'lucide-react'
import { formatXof, timeAgo } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { NEXT_STEP, canCancel, urgencyOf, type Urgency } from '../domain'
import { type Order, type OrderStatus } from '../schemas'
import { PlaceTile } from './place-tile'

interface OrderCardProps {
  order: Order
  busy: boolean
  /** Heure de référence, rafraîchie par le parent pour actualiser « il y a X min » */
  now: Date
  onChangeStatus: (id: string, status: OrderStatus) => void
  onMarkPaid: (id: string) => void
}

const URGENCY_STYLES: Record<Urgency, { bar: string; time: string }> = {
  normal: { bar: 'border-s-border', time: 'text-muted-foreground' },
  late: {
    bar: 'border-s-brand-saffron',
    time: 'font-semibold text-amber-700 dark:text-amber-400',
  },
  'very-late': {
    bar: 'border-s-destructive',
    time: 'font-semibold text-destructive',
  },
}

const STEP_STYLES: Partial<Record<OrderStatus, string>> = {
  PREPARING:
    'bg-amber-100 text-amber-900 hover:bg-amber-200 dark:bg-amber-500/20 dark:text-amber-200 dark:hover:bg-amber-500/30',
  READY:
    'bg-emerald-100 text-emerald-900 hover:bg-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-200 dark:hover:bg-emerald-500/30',
  SERVED:
    'bg-sky-100 text-sky-900 hover:bg-sky-200 dark:bg-sky-500/20 dark:text-sky-200 dark:hover:bg-sky-500/30',
}

/** Ticket de commande : lisible à bout de bras, boutons assez grands pour un doigt. */
export function OrderCard({
  order,
  busy,
  now,
  onChangeStatus,
  onMarkPaid,
}: OrderCardProps) {
  const [confirmCancel, setConfirmCancel] = useState(false)
  const next = NEXT_STEP[order.orderStatus]
  const urgency = URGENCY_STYLES[urgencyOf(order, now)]

  return (
    <article
      data-testid={`order-${order.orderNumber}`}
      className={cn(
        'space-y-4 rounded-xl border border-s-4 bg-card p-4 shadow-xs',
        urgency.bar
      )}
    >
      <header className='flex items-center gap-3'>
        <PlaceTile order={order} />
        <div className='min-w-0 flex-1 space-y-1'>
          <div className='flex items-center justify-between gap-2'>
            <span className='rounded-md bg-muted px-2 py-0.5 text-xs font-semibold'>
              n°{order.orderNumber}
            </span>
            <span
              className={cn('flex items-center gap-1 text-xs', urgency.time)}
            >
              <Clock className='size-3.5' aria-hidden='true' />
              {timeAgo(order.createdAt, now)}
            </span>
          </div>
          <p className='truncate text-sm text-muted-foreground'>
            {order.customerName ??
              (order.orderType === 'TAKE_AWAY' ? 'À emporter' : 'Sur place')}
          </p>
        </div>
        {canCancel(order) && (
          <Button
            size='icon'
            variant='ghost'
            className='-me-2 size-9 self-start text-muted-foreground hover:bg-destructive/10 hover:text-destructive'
            aria-label={`Annuler la commande n°${order.orderNumber}`}
            title='Annuler la commande'
            disabled={busy}
            onClick={() => setConfirmCancel(true)}
          >
            <X className='size-4' />
          </Button>
        )}
      </header>

      <ul className='overflow-hidden rounded-lg text-[15px] leading-snug'>
        {order.lines.map((line) => (
          <li key={line.id} className='px-3 py-2.5 odd:bg-muted/70'>
            <span className='font-semibold tabular-nums'>
              {line.quantity} ×
            </span>{' '}
            {line.dishName}
            {line.guestName && (
              <span className='text-muted-foreground'> ({line.guestName})</span>
            )}
            {line.note && (
              <p className='mt-1 flex items-start gap-1.5 text-xs text-amber-700 dark:text-amber-400'>
                <StickyNote
                  className='mt-0.5 size-3.5 shrink-0'
                  aria-hidden='true'
                />
                {line.note}
              </p>
            )}
          </li>
        ))}
      </ul>

      <div className='flex items-center justify-between border-t pt-4'>
        <span className='text-base font-semibold tabular-nums'>
          {formatXof(order.totalAmount)}
        </span>
        <Badge
          variant='outline'
          className={cn(
            'px-2 py-0.5 text-xs',
            order.paid
              ? 'border-emerald-500/40 text-emerald-700 dark:text-emerald-400'
              : 'border-amber-500/50 text-amber-700 dark:text-amber-400'
          )}
        >
          {order.paid ? 'Payée' : 'À payer'}
        </Badge>
      </div>

      <div>
        <div className='flex gap-2'>
          {next && (
            <Button
              size='sm'
              className={cn(
                'h-9 flex-1 text-sm font-semibold shadow-none',
                STEP_STYLES[next.status]
              )}
              disabled={busy}
              onClick={() => onChangeStatus(order.id, next.status)}
            >
              {busy && <Loader2 className='animate-spin' />}
              {next.label}
            </Button>
          )}
          {!order.paid && (
            <Button
              size='sm'
              variant='outline'
              className='h-9 flex-1 text-sm shadow-none'
              disabled={busy}
              onClick={() => onMarkPaid(order.id)}
            >
              <Banknote /> Encaisser
            </Button>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmCancel}
        onOpenChange={setConfirmCancel}
        title={`Annuler la commande n°${order.orderNumber} ?`}
        desc='Le client ne la recevra pas. Cette action est définitive.'
        confirmText='Annuler la commande'
        cancelBtnText='Retour'
        destructive
        handleConfirm={() => {
          setConfirmCancel(false)
          onChangeStatus(order.id, 'CANCELLED')
        }}
      />
    </article>
  )
}
