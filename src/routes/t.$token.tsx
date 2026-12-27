import { createFileRoute } from '@tanstack/react-router'
import { TableOrderPage } from '@/features/client'

export const Route = createFileRoute('/t/$token')({
  component: function Page() {
    const { token } = Route.useParams()
    return <TableOrderPage token={token} />
  },
})
