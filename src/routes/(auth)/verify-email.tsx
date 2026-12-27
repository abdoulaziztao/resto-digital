import { createFileRoute } from '@tanstack/react-router'
import { tokenSearchSchema } from '@/features/auth/schemas'
import { VerifyEmail } from '@/features/auth/verify-email'

export const Route = createFileRoute('/(auth)/verify-email')({
  validateSearch: tokenSearchSchema,
  component: function Page() {
    const { token } = Route.useSearch()
    return <VerifyEmail token={token} />
  },
})
