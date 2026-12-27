import { Navigate, useLocation } from '@tanstack/react-router'
import { useMe } from '@/features/auth/queries'
import { isBlocked } from '../domain'

export const SUBSCRIPTION_PATH = '/subscription'

/**
 * Abonnement expiré : tant qu'il n'est pas renouvelé, la seule page accessible est celle de l'abonnement
 * (le backend répond 402 partout ailleurs). Le profil est rechargé quand un 402 survient (main.tsx).
 */
export function SubscriptionGate({ children }: { children: React.ReactNode }) {
  const { subscription, role } = useMe()
  const { pathname } = useLocation()

  if (
    role !== 'SUPER_ADMIN' &&
    isBlocked(subscription) &&
    pathname !== SUBSCRIPTION_PATH
  ) {
    return <Navigate to={SUBSCRIPTION_PATH} replace />
  }
  return children
}
