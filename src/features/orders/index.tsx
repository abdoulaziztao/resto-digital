import { Volume2, VolumeOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { CallsBar } from '@/features/service-calls/components/calls-bar'
import { useLiveCalls } from '@/features/service-calls/hooks'
import { LiveStatus } from './components/live-status'
import { OrdersBoard } from './components/orders-board'
import { OrdersSwitch } from './components/orders-switch'
import { useActiveOrders, useLiveOrders } from './hooks'
import { useSoundPreference } from './sound-preference'

export function OrdersPage() {
  const sound = useSoundPreference()
  const { data: orders, isLoading } = useActiveOrders()
  useLiveOrders(sound.enabled)
  useLiveCalls(sound.enabled)

  return (
    <>
      <PageHeader
        title='Commandes'
        actions={
          <>
            <LiveStatus />
            <Button
              variant='outline'
              size='lg'
              aria-pressed={sound.enabled}
              onClick={sound.toggle}
            >
              {sound.enabled ? <Volume2 /> : <VolumeOff />}
              {sound.enabled ? 'Son activé' : 'Son coupé'}
            </Button>
          </>
        }
      />

      <Main fixed className='gap-3'>
        <OrdersSwitch className='self-start' />
        <CallsBar />
        <OrdersBoard orders={orders} isLoading={isLoading} />
      </Main>
    </>
  )
}
