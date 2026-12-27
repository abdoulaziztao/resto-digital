import { createFileRoute } from '@tanstack/react-router'
import { requireRole } from '@/features/auth/guards'
import { MenuPage } from '@/features/menu'

export const Route = createFileRoute('/_authenticated/menu/')({
  // Le backend réserve le menu à l'ADMIN : on évite d'afficher une page vouée à l'échec
  beforeLoad: ({ context }) => requireRole(context.queryClient, ['ADMIN']),
  component: MenuPage,
})
