import { Link } from '@tanstack/react-router'
import { TriangleAlert } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useMe } from '@/features/auth/queries'
import { bannerFor } from '../domain'
import { SUBSCRIPTION_PATH } from './subscription-gate'

/** Bandeau en haut de l'application quand la fin de l'essai ou de l'abonnement approche. */
export function SubscriptionBanner() {
  const { subscription, role } = useMe()
  const banner = bannerFor(subscription)
  // Seul le propriétaire peut renouveler : les employés n'ont pas à voir ce bandeau
  if (!banner || role !== 'ADMIN') return null

  return (
    <div
      role='status'
      className={cn(
        'flex items-center justify-center gap-2 px-4 py-2 text-center text-sm',
        banner.tone === 'danger'
          ? 'bg-destructive text-white'
          : 'bg-amber-100 text-amber-950 dark:bg-amber-500/20 dark:text-amber-100'
      )}
    >
      <TriangleAlert className='size-4 shrink-0' />
      <span>{banner.text}</span>
      <Link
        to={SUBSCRIPTION_PATH}
        className='font-semibold underline underline-offset-2'
      >
        Voir les formules
      </Link>
    </div>
  )
}
