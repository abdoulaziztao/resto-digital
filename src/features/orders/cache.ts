import { type QueryClient } from '@tanstack/react-query'
import { isActive } from './domain'
import { type Order } from './schemas'

export const activeOrdersKey = ['orders', 'active'] as const
export const orderHistoryKey = (day: string) =>
  ['orders', 'history', day] as const

/** Ajoute ou met à jour une commande dans la liste affichée ; la retire si elle n'est plus active. */
export function upsertOrder(queryClient: QueryClient, order: Order): void {
  queryClient.setQueryData<Order[]>(activeOrdersKey, (current) => {
    if (!current) return current
    const others = current.filter((existing) => existing.id !== order.id)
    return isActive(order) ? [...others, order] : others
  })
}
