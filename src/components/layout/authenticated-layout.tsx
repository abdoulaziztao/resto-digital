import { Outlet } from '@tanstack/react-router'
import { RealtimeProvider } from '@/lib/realtime/realtime-provider'
import { NetworkActivity } from '@/components/network-activity'
import { SkipToMain } from '@/components/skip-to-main'
import { SubscriptionBanner } from '@/features/subscription/components/subscription-banner'
import { SubscriptionGate } from '@/features/subscription/components/subscription-gate'
import { BottomNav, NavRail } from './nav-rail'

type AuthenticatedLayoutProps = {
  children?: React.ReactNode
}

export function AuthenticatedLayout({ children }: AuthenticatedLayoutProps) {
  return (
    <RealtimeProvider>
      <SkipToMain />
      <NetworkActivity />
      <NavRail />
      {/* Les pages « fixed » prennent exactement la hauteur de l'écran (moins la barre du bas sur mobile) */}
      <div className='flex min-h-svh flex-col pb-16 has-data-[layout=fixed]:h-[calc(100svh-4rem)] has-data-[layout=fixed]:min-h-0 has-data-[layout=fixed]:pb-0 md:ps-24 md:pb-0 md:has-data-[layout=fixed]:h-svh'>
        <SubscriptionBanner />
        <SubscriptionGate>{children ?? <Outlet />}</SubscriptionGate>
      </div>
      <BottomNav />
    </RealtimeProvider>
  )
}
