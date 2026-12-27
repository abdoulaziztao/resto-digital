import { createFileRoute } from '@tanstack/react-router'
import { requireRole } from '@/features/auth/guards'
import { SettingsRestaurant } from '@/features/settings/restaurant'

export const Route = createFileRoute('/_authenticated/settings/')({
  // Seul le propriétaire modifie le restaurant (le backend l'impose aussi) ; un employé va à la sécurité
  beforeLoad: ({ context }) =>
    requireRole(context.queryClient, ['ADMIN'], '/settings/security'),
  component: SettingsRestaurant,
})
