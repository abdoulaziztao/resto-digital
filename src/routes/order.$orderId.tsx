import { createFileRoute } from '@tanstack/react-router'
import { OrderTrackingPage } from '@/features/client'

export const Route = createFileRoute('/order/$orderId')({
  component: function Page() {
    const { orderId } = Route.useParams()
    return <OrderTrackingPage orderId={orderId} />
  },
})
