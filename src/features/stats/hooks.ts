import { useQuery } from '@tanstack/react-query'
import { fetchStats } from './api'
import { type StatsPeriod } from './schemas'

export function useStats(period: StatsPeriod) {
  return useQuery({
    queryKey: ['stats', period],
    queryFn: () => fetchStats(period),
    staleTime: 30_000,
    refetchOnMount: 'always',
    // Les ventes s'ajoutent toute la journée : l'écran ouvert se met à jour tout seul
    refetchInterval: 60_000,
  })
}
