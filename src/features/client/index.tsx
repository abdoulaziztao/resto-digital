import { ClientShell } from './components/client-shell'
import { ClientError, ClientLoading } from './components/client-state'
import { OrderFlow } from './components/order-flow'
import { TrackingView } from './components/tracking-view'
import { useTableContext, useTracking } from './hooks'
import { recallOrder } from './orders-memory'

/** /t/<qrToken> : le client a scanné le QR code de sa table. */
export function TableOrderPage({ token }: { token: string }) {
  const table = useTableContext(token)
  if (table.isPending) return <ClientLoading />
  if (table.isError)
    return (
      <ClientError error={table.error} onRetry={() => void table.refetch()} />
    )
  return <OrderFlow context={table.data} />
}

/** /r/<restaurantId> : commande à emporter. */
export function TakeawayOrderPage({ restaurantId }: { restaurantId: string }) {
  return <OrderFlow context={{ mode: 'takeaway', restaurantId }} />
}

/** /order/<orderId> : suivi de la commande, actualisé toutes les quelques secondes. */
export function OrderTrackingPage({ orderId }: { orderId: string }) {
  const tracking = useTracking(orderId)
  if (tracking.isPending)
    return <ClientLoading label='Chargement de votre commande…' />
  if (tracking.isError)
    return (
      <ClientError
        error={tracking.error}
        onRetry={() => void tracking.refetch()}
      />
    )

  return (
    <ClientShell title='Suivi de commande' compact>
      <TrackingView
        tracking={tracking.data}
        remembered={recallOrder(orderId)}
      />
    </ClientShell>
  )
}
