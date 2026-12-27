import { useEffect, useMemo, useState } from 'react'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { BOARD_COLUMNS, groupByStatus } from '../domain'
import { useOrderActions } from '../hooks'
import { type Order, type OrderStatus } from '../schemas'
import { OrderCard } from './order-card'

/** Rafraîchit « il y a X min » toutes les 30 secondes sans recharger les données. */
function useNow(intervalMs = 30_000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(timer)
  }, [intervalMs])
  return now
}

const ACCENTS: Record<OrderStatus, string> = {
  PENDING: 'bg-brand-saffron',
  PREPARING: 'bg-primary',
  READY: 'bg-emerald-500',
  SERVED: 'bg-muted-foreground',
  CANCELLED: 'bg-muted-foreground',
}

interface OrdersBoardProps {
  orders: Order[] | undefined
  isLoading: boolean
}

/**
 * Tableau des commandes. Large (tablette en paysage, ordinateur) : quatre colonnes
 * visibles d'un coup, chacune défile seule. Étroit (tablette en portrait, mobile) :
 * une seule colonne à la fois, choisie dans une barre d'onglets avec les compteurs.
 */
export function OrdersBoard({ orders, isLoading }: OrdersBoardProps) {
  const now = useNow()
  const actions = useOrderActions()
  const groups = useMemo(() => groupByStatus(orders ?? []), [orders])
  const [active, setActive] = useState<OrderStatus>('PENDING')

  return (
    <div className='@container flex min-h-0 flex-1 flex-col gap-3'>
      <div
        role='tablist'
        aria-label='Étapes des commandes'
        className='grid grid-cols-4 gap-1.5 @4xl:hidden'
      >
        {BOARD_COLUMNS.map((column) => (
          <button
            key={column.status}
            type='button'
            role='tab'
            aria-selected={active === column.status}
            onClick={() => setActive(column.status)}
            className={cn(
              'flex min-h-14 flex-col items-center justify-center rounded-xl px-1 text-sm font-medium transition-colors',
              active === column.status
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground'
            )}
          >
            <span className='font-display text-lg leading-none font-bold'>
              {groups[column.status].length}
            </span>
            <span className='text-xs'>{column.tab}</span>
          </button>
        ))}
      </div>

      <div className='min-h-0 flex-1 @4xl:grid @4xl:grid-cols-4 @4xl:gap-4'>
        {BOARD_COLUMNS.map((column) => {
          const columnOrders = groups[column.status]
          return (
            <section
              key={column.status}
              aria-label={column.title}
              className={cn(
                'h-full min-h-0 flex-col rounded-2xl bg-muted/60 p-3.5',
                active === column.status ? 'flex' : 'hidden @4xl:flex'
              )}
            >
              <h2 className='mb-3.5 flex items-center gap-2 px-1 font-display text-sm font-semibold'>
                <span
                  className={cn('size-3 rounded-full', ACCENTS[column.status])}
                  aria-hidden='true'
                />
                {column.title}
                <span className='ms-auto rounded-full bg-background px-2 py-0.5 text-xs'>
                  {columnOrders.length}
                </span>
              </h2>

              <div className='min-h-0 flex-1 space-y-3.5 overflow-y-auto overscroll-contain pb-1'>
                {isLoading ? (
                  <Skeleton className='h-40 w-full rounded-xl' />
                ) : columnOrders.length === 0 ? (
                  <p className='rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground'>
                    {column.empty}
                  </p>
                ) : (
                  columnOrders.map((order) => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      now={now}
                      busy={actions.busyOrderId === order.id}
                      onChangeStatus={actions.changeStatus}
                      onMarkPaid={actions.markPaid}
                    />
                  ))
                )}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
