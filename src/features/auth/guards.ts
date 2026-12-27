import { type QueryClient } from '@tanstack/react-query'
import { redirect } from '@tanstack/react-router'
import { HOME_PATH } from '@/config/routes'
import { meQueryOptions } from './queries'
import { type Role } from './schemas'

/**
 * Garde de route par rôle, à utiliser dans `beforeLoad`.
 * Ce n'est qu'un confort d'interface : c'est le backend qui refuse réellement l'accès.
 */
export async function requireRole(
  queryClient: QueryClient,
  allowed: Role[],
  redirectTo: string = HOME_PATH
) {
  const me = await queryClient.ensureQueryData(meQueryOptions)
  if (!allowed.includes(me.role)) throw redirect({ to: redirectTo })
}
