import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { meQueryOptions } from '@/features/auth/queries'
import { fetchPlans, fetchSubscription } from './api'
import { planOffers } from './domain'

/** Toujours rechargé à l'ouverture : l'activation est manuelle, elle peut avoir eu lieu entre-temps. */
export function useSubscription() {
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: ['subscription'],
    queryFn: fetchSubscription,
    staleTime: 0,
  })

  // Si l'état a changé (renouvellement activé), on met aussi à jour le profil (bandeau, blocage)
  const state = query.data?.state
  useEffect(() => {
    if (state)
      void queryClient.invalidateQueries({ queryKey: meQueryOptions.queryKey })
  }, [state, queryClient])

  return query
}

export function usePlans() {
  return useQuery({
    queryKey: ['plans'],
    queryFn: fetchPlans,
    staleTime: 60 * 60 * 1000,
    select: planOffers,
  })
}
