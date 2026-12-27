import { apiClient } from '@/lib/api/client'
import { tableSchema, tablesSchema, type RestaurantTable } from './schemas'

export async function fetchTables(
  restaurantId: string
): Promise<RestaurantTable[]> {
  // Le backend exige ce paramètre, mais lit le restaurant dans le jeton
  const { data } = await apiClient.get('/tables', { params: { restaurantId } })
  return tablesSchema.parse(data)
}

export async function createTable(number: string): Promise<RestaurantTable> {
  const { data } = await apiClient.post('/tables', { number })
  return tableSchema.parse(data)
}

export async function setTableActive(
  id: string,
  active: boolean
): Promise<RestaurantTable> {
  const { data } = await apiClient.patch(`/tables/${id}/active`, { active })
  return tableSchema.parse(data)
}

export async function regenerateTableQr(id: string): Promise<RestaurantTable> {
  const { data } = await apiClient.post(`/tables/${id}/regenerate-qr`)
  return tableSchema.parse(data)
}

export async function deleteTable(id: string): Promise<void> {
  await apiClient.delete(`/tables/${id}`)
}
