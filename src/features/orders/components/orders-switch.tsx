import { Link } from '@tanstack/react-router'
import { cn } from '@/lib/utils'

const TABS = [
  { to: '/orders', label: 'En cours' },
  { to: '/orders/history', label: 'Terminées' },
] as const

const BASE =
  'flex min-h-11 items-center justify-center rounded-lg px-5 text-sm font-semibold text-muted-foreground transition-colors pointer-coarse:min-h-12'

/** Bascule entre les commandes à traiter et celles déjà terminées. */
export function OrdersSwitch({ className }: { className?: string }) {
  return (
    <nav
      aria-label='Commandes'
      className={cn('inline-flex gap-1 rounded-xl bg-muted p-1', className)}
    >
      {TABS.map((tab) => (
        <Link
          key={tab.to}
          to={tab.to}
          activeOptions={{ exact: true }}
          className={BASE}
          activeProps={{
            className: 'bg-background text-foreground shadow-xs',
            'aria-current': 'page',
          }}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  )
}
