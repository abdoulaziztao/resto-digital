import { useMutation, useQuery } from '@tanstack/react-query'
import { toApiError } from '@/lib/api/errors'
import { notifyError } from '@/lib/api/notify-error'
import {
  callService,
  fetchMenu,
  fetchTableByToken,
  fetchTracking,
  placeOrder,
} from './api'
import { type OrderContext } from './schemas'
import { isFinished, TRACKING_POLL_MS } from './tracking'

/** Le client n'a pas de session : on évite de retenter un 4xx (déjà géré par le query client). */
export function useTableContext(qrToken: string) {
  return useQuery({
    queryKey: ['client', 'table', qrToken],
    queryFn: async (): Promise<OrderContext> => {
      const table = await fetchTableByToken(qrToken)
      return {
        mode: 'table',
        restaurantId: table.restaurantId,
        qrToken: table.qrToken,
        tableNumber: table.number,
      }
    },
    staleTime: 5 * 60 * 1000,
  })
}

export function useClientMenu(restaurantId: string | undefined) {
  return useQuery({
    queryKey: ['client', 'menu', restaurantId],
    queryFn: () => fetchMenu(restaurantId!),
    enabled: Boolean(restaurantId),
    staleTime: 60 * 1000,
  })
}

export function usePlaceOrder() {
  return useMutation({
    mutationFn: placeOrder,
    // Les 429 / 400 sont affichés dans le panier (message contextuel), pas en toast
    onError: () => undefined,
  })
}

export function useTracking(orderId: string) {
  return useQuery({
    queryKey: ['client', 'tracking', orderId],
    queryFn: () => fetchTracking(orderId),
    // On interroge régulièrement (le WebSocket du backend demande une authentification)
    refetchInterval: (query) =>
      query.state.data && isFinished(query.state.data.status)
        ? false
        : TRACKING_POLL_MS,
    refetchIntervalInBackground: false,
    staleTime: 0,
  })
}

export function useServiceCall() {
  return useMutation({
    mutationFn: callService,
    onError: (error) => notifyError(toApiError(error)),
  })
}
