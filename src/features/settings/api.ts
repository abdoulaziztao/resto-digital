import { apiClient } from '@/lib/api/client'
import { type toUpdateRestaurantRequest } from './mappers'
import { passwordChangedSchema } from './schemas'

export async function updateRestaurant(
  request: ReturnType<typeof toUpdateRestaurantRequest>
): Promise<void> {
  await apiClient.put('/my-restaurant', request)
}

/** Le backend invalide les anciens jetons et en renvoie un nouveau : on le renvoie à l'appelant. */
export async function changePassword(input: {
  currentPassword: string
  newPassword: string
}): Promise<string> {
  const { data } = await apiClient.put('/me/password', input)
  return passwordChangedSchema.parse(data).token
}
