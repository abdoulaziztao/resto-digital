import { createFileRoute } from '@tanstack/react-router'
import { TakeawayOrderPage } from '@/features/client'

export const Route = createFileRoute('/r/$restaurantId')({
  component: function Page() {
    const { restaurantId } = Route.useParams()
    return <TakeawayOrderPage restaurantId={restaurantId} />
  },
})
