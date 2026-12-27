import { queryOptions, useSuspenseQuery } from '@tanstack/react-query'
import { fetchMe } from './api'

export const meQueryOptions = queryOptions({
  queryKey: ['me'],
  queryFn: fetchMe,
  staleTime: 5 * 60 * 1000,
})

/**
 * Utilisateur connecté. À utiliser uniquement sous les routes protégées :
 * la garde de route (_authenticated) a déjà chargé la donnée.
 */
export function useMe() {
  return useSuspenseQuery(meQueryOptions).data
}
