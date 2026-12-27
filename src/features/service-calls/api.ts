import { apiClient } from '@/lib/api/client'
import {
  serviceCallSchema,
  serviceCallsSchema,
  type ServiceCall,
} from './schemas'

export async function fetchPendingCalls(): Promise<ServiceCall[]> {
  const { data } = await apiClient.get('/calls')
  return serviceCallsSchema.parse(data)
}

export async function resolveCall(id: string): Promise<ServiceCall> {
  const { data } = await apiClient.patch(`/calls/${id}/resolve`)
  return serviceCallSchema.parse(data)
}
