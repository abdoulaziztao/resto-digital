import { createFileRoute } from '@tanstack/react-router'
import { requireRole } from '@/features/auth/guards'
import { StaffPage } from '@/features/staff'

export const Route = createFileRoute('/_authenticated/staff/')({
  // Seul le propriétaire gère l'équipe (le backend l'impose aussi)
  beforeLoad: ({ context }) => requireRole(context.queryClient, ['ADMIN']),
  component: StaffPage,
})
