import { createFileRoute } from '@tanstack/react-router'
import { OrdersHistoryPage } from '@/features/orders/history'

export const Route = createFileRoute('/_authenticated/orders/history')({
  component: OrdersHistoryPage,
})
