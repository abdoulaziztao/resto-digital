import { createFileRoute } from '@tanstack/react-router'
import { ResetPassword } from '@/features/auth/reset-password'
import { tokenSearchSchema } from '@/features/auth/schemas'

export const Route = createFileRoute('/(auth)/reset-password')({
  validateSearch: tokenSearchSchema,
  component: function Page() {
    const { token } = Route.useSearch()
    return <ResetPassword token={token} />
  },
})
