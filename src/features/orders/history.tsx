import { useMemo, useState } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { DayPicker } from './components/day-picker'
import { HistoryCard } from './components/history-card'
import { HistorySummary } from './components/history-summary'
import { OrdersSwitch } from './components/orders-switch'
import { summarizeDay } from './domain'
import { todayKey } from './history-date'
import { useOrderHistory } from './hooks'

/** Commandes terminées d'un jour (aujourd'hui par défaut), avec les totaux de la journée. */
export function OrdersHistoryPage() {
  const [day, setDay] = useState(() => todayKey())
  const history = useOrderHistory(day)
  const orders = history.data
  const summary = useMemo(() => orders && summarizeDay(orders), [orders])

  return (
    <>
      <PageHeader title='Commandes' />

      <Main className='@container space-y-5'>
        <OrdersSwitch />
        <DayPicker day={day} onChange={setDay} />
        <HistorySummary summary={summary} />

        {history.isError ? (
          <Alert variant='destructive'>
            <AlertTitle>Impossible de charger l'historique</AlertTitle>
            <AlertDescription className='flex flex-wrap items-center gap-3'>
              Vérifie ta connexion, puis réessaie.
              <Button variant='outline' onClick={() => void history.refetch()}>
                Réessayer
              </Button>
            </AlertDescription>
          </Alert>
        ) : !orders ? (
          <div className='grid gap-3 @3xl:grid-cols-2 @6xl:grid-cols-3'>
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className='h-28 rounded-xl' />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <p className='rounded-xl border border-dashed p-10 text-center text-muted-foreground'>
            Aucune commande terminée ce jour-là.
          </p>
        ) : (
          <div className='grid gap-3 @3xl:grid-cols-2 @6xl:grid-cols-3'>
            {orders.map((order) => (
              <HistoryCard key={order.id} order={order} />
            ))}
          </div>
        )}
      </Main>
    </>
  )
}
