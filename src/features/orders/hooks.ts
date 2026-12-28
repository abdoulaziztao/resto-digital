import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { playBeep } from '@/lib/beep'
import { useTopic } from '@/lib/realtime/use-topic'
import { useNewItems } from '@/lib/use-new-items'
import { useMe } from '@/features/auth/queries'
import {
  fetchActiveOrders,
  fetchOrderHistory,
  markOrderPaid,
  updateOrderStatus,
} from './api'
import { activeOrdersKey, orderHistoryKey, upsertOrder } from './cache'
import { orderPlace } from './domain'
import { todayKey } from './history-date'
import { orderSchema, type Order, type OrderStatus } from './schemas'

/** Délai de rechargement de secours : au pire, une commande apparaît avec ce retard. */
const SAFETY_REFETCH_MS = 20_000

export function useActiveOrders() {
  return useQuery({
    queryKey: activeOrdersKey,
    queryFn: fetchActiveOrders,
    // Le temps réel tient la liste à jour ; le rechargement régulier est un filet de sécurité
    // (onglet en arrière-plan, connexion coupée sans que le navigateur s'en aperçoive)
    staleTime: 10_000,
    refetchInterval: SAFETY_REFETCH_MS,
    refetchIntervalInBackground: true,
  })
}

/** Historique d'un jour. Toujours rechargé à l'ouverture : les commandes se terminent en continu. */
export function useOrderHistory(day: string) {
  return useQuery({
    queryKey: orderHistoryKey(day),
    queryFn: () => fetchOrderHistory(day),
    refetchOnMount: 'always',
    // Seul le jour courant bouge encore : les jours passés sont figés
    refetchInterval: day === todayKey() ? 30_000 : false,
  })
}

/**
 * Branche la liste sur le canal temps réel du restaurant, et alerte (notification + son)
 * à l'arrivée d'une nouvelle commande en attente, qu'elle vienne du temps réel ou du rechargement de secours.
 */
export function useLiveOrders(soundEnabled: boolean) {
  const queryClient = useQueryClient()
  const restaurantId = useMe().restaurant?.id
  const { data: orders } = useActiveOrders()

  useTopic(
    restaurantId ? `/topic/restaurants/${restaurantId}/orders` : null,
    orderSchema,
    (order) => upsertOrder(queryClient, order)
  )

  useNewItems(orders, (fresh) => {
    const pending = fresh.filter((order) => order.orderStatus === 'PENDING')
    for (const order of pending) {
      toast.info(
        `Nouvelle commande n°${order.orderNumber} · ${orderPlace(order)}`
      )
    }
    if (pending.length > 0 && soundEnabled) playBeep()
  })
}

/** Actions sur une commande. Expose l'id de la commande en cours de traitement pour bloquer ses boutons. */
export function useOrderActions() {
  const queryClient = useQueryClient()

  const onSuccess = (order: Order) => upsertOrder(queryClient, order)
  // Si le serveur refuse (ex. statut déjà changé ailleurs), on recharge la vérité
  const onError = () =>
    void queryClient.invalidateQueries({ queryKey: activeOrdersKey })

  const changeStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      updateOrderStatus(id, status),
    onSuccess,
    onError,
  })
  const markPaid = useMutation({
    mutationFn: (id: string) => markOrderPaid(id),
    onSuccess,
    onError,
  })

  const busyOrderId =
    (changeStatus.isPending ? changeStatus.variables?.id : undefined) ??
    (markPaid.isPending ? markPaid.variables : undefined) ??
    null

  return {
    changeStatus: (id: string, status: OrderStatus) =>
      changeStatus.mutate({ id, status }),
    markPaid: (id: string) => markPaid.mutate(id),
    busyOrderId,
  }
}
