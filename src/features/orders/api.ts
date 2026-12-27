import { apiClient } from '@/lib/api/client'
import {
  orderSchema,
  ordersSchema,
  type Order,
  type OrderStatus,
} from './schemas'

export async function fetchActiveOrders(): Promise<Order[]> {
  const { data } = await apiClient.get('/orders')
  return ordersSchema.parse(data)
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus
): Promise<Order> {
  const { data } = await apiClient.patch(`/orders/${id}/status`, { status })
  return orderSchema.parse(data)
}

export async function markOrderPaid(id: string): Promise<Order> {
  const { data } = await apiClient.patch(`/orders/${id}/paid`)
  return orderSchema.parse(data)
}

/** Commandes terminées (servies et payées, ou annulées) d'un jour : `day` au format YYYY-MM-DD. */
export async function fetchOrderHistory(day: string): Promise<Order[]> {
  const { data } = await apiClient.get('/orders/history', {
    params: { date: day },
  })
  return ordersSchema.parse(data)
}
