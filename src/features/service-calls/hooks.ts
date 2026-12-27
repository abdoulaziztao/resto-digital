import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { playBeep } from '@/lib/beep'
import { useTopic } from '@/lib/realtime/use-topic'
import { useNewItems } from '@/lib/use-new-items'
import { useMe } from '@/features/auth/queries'
import { fetchPendingCalls, resolveCall } from './api'
import { CALL_LABELS, serviceCallSchema, type ServiceCall } from './schemas'

const pendingCallsKey = ['service-calls', 'pending'] as const

/** Garde seulement les appels non traités, sans doublon. */
function upsertPending(current: ServiceCall[] | undefined, call: ServiceCall) {
  if (!current) return current
  const others = current.filter((existing) => existing.id !== call.id)
  return call.resolved ? others : [...others, call]
}

export function usePendingCalls() {
  return useQuery({
    queryKey: pendingCallsKey,
    queryFn: fetchPendingCalls,
    staleTime: 10_000,
    // Filet de sécurité si le temps réel est coupé (onglet en arrière-plan)
    refetchInterval: 20_000,
    refetchIntervalInBackground: true,
  })
}

export function useLiveCalls(soundEnabled: boolean) {
  const queryClient = useQueryClient()
  const restaurantId = useMe().restaurant?.id
  const { data: calls } = usePendingCalls()

  useTopic(
    restaurantId ? `/topic/restaurants/${restaurantId}/calls` : null,
    serviceCallSchema,
    (call) =>
      queryClient.setQueryData<ServiceCall[]>(pendingCallsKey, (list) =>
        upsertPending(list, call)
      )
  )

  useNewItems(calls, (fresh) => {
    for (const call of fresh) {
      toast.warning(`Table ${call.tableNumber} ${CALL_LABELS[call.type]}`)
    }
    if (soundEnabled) playBeep()
  })
}

export function useResolveCall() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: resolveCall,
    onSuccess: (call) =>
      queryClient.setQueryData<ServiceCall[]>(pendingCallsKey, (list) =>
        upsertPending(list, call)
      ),
    onError: () =>
      void queryClient.invalidateQueries({ queryKey: pendingCallsKey }),
  })
}
