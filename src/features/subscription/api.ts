import { apiClient } from '@/lib/api/client'
import { subscriptionSchema, type Subscription } from '@/features/auth/schemas'
import { plansSchema, type Plan } from './schemas'

export async function fetchSubscription(): Promise<Subscription> {
  const { data } = await apiClient.get('/subscription')
  return subscriptionSchema.parse(data)
}

export async function fetchPlans(): Promise<Plan[]> {
  const { data } = await apiClient.get('/plans')
  return plansSchema.parse(data)
}
