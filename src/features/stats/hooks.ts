import { useQuery } from '@tanstack/react-query'
import { fetchStats } from './api'
import { type StatsPeriod } from './schemas'

export function useStats(period: StatsPeriod) {
  return useQuery({
    queryKey: ['stats', period],
    queryFn: () => fetchStats(period),
    staleTime: 60_000,
    refetchOnMount: 'always',
  })
}
