import { apiClient } from '@/lib/api/client'
import { type buildOrderRequest } from './mappers'
import {
  menuSchema,
  placedOrderSchema,
  tableLookupSchema,
  trackingSchema,
  type Menu,
  type ServiceCallType,
  type TableLookup,
  type Tracking,
} from './schemas'

export async function fetchTableByToken(qrToken: string): Promise<TableLookup> {
  const { data } = await apiClient.get(
    `/tables/qr/${encodeURIComponent(qrToken)}`
  )
  return tableLookupSchema.parse(data)
}

export async function fetchMenu(restaurantId: string): Promise<Menu> {
  const { data } = await apiClient.get(
    `/restaurants/${encodeURIComponent(restaurantId)}/menu`
  )
  return menuSchema.parse(data)
}

export async function placeOrder(
  request: ReturnType<typeof buildOrderRequest>
) {
  const { data } = await apiClient.post('/orders', request)
  return placedOrderSchema.parse(data)
}

export async function fetchTracking(orderId: string): Promise<Tracking> {
  const { data } = await apiClient.get(
    `/orders/${encodeURIComponent(orderId)}/tracking`
  )
  return trackingSchema.parse(data)
}

export async function callService(input: {
  qrToken: string
  type: ServiceCallType
}): Promise<void> {
  await apiClient.post('/calls', input)
}
