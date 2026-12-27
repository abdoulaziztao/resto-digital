import { apiClient } from '@/lib/api/client'
import { statsSchema, type Stats, type StatsPeriod } from './schemas'

export async function fetchStats(period: StatsPeriod): Promise<Stats> {
  const { data } = await apiClient.get('/stats', { params: { period } })
  return statsSchema.parse(data)
}
