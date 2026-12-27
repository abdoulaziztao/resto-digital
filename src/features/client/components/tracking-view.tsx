import { useEffect, useRef } from 'react'
import {
  BellRing,
  Check,
  ChefHat,
  CircleX,
  PartyPopper,
  Receipt,
  Send,
  type LucideIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { formatXof } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { type OrderStatus } from '@/features/orders/schemas'
import { useServiceCall } from '../hooks'
import { type RememberedOrder } from '../orders-memory'
import { type ServiceCallType, type Tracking } from '../schemas'
import {
  currentStepIndex,
  isFinished,
  TRACKING_MESSAGES,
  TRACKING_TITLES,
  TRACKING_STEPS,
} from '../tracking'

const STATUS_ICONS: Record<OrderStatus, LucideIcon> = {
  PENDING: Send,
  PREPARING: ChefHat,
  READY: BellRing,
  SERVED: PartyPopper,
  CANCELLED: CircleX,
}

/** Fait vibrer le téléphone une fois, quand la commande passe à « prête ». */
function useVibrateWhenReady(status: OrderStatus) {
  const previous = useRef(status)
  useEffect(() => {
    if (previous.current !== 'READY' && status === 'READY')
      navigator.vibrate?.([200, 100, 200])
    previous.current = status
  }, [status])
}

/** Suivi : un ticket de caisse avec le numéro, l'étape en cours et le détail. */
export function TrackingView({
  tracking,
  remembered,
}: {
  tracking: Tracking
  remembered?: RememberedOrder
}) {
  const cancelled = tracking.status === 'CANCELLED'
  const ready = tracking.status === 'READY'
  const current = currentStepIndex(tracking.status)
  const StatusIcon = STATUS_ICONS[tracking.status]
  useVibrateWhenReady(tracking.status)

  return (
    <div className='mx-auto max-w-md space-y-4'>
      <article className='overflow-hidden rounded-3xl border bg-card shadow-lg'>
        <section
          className={cn(
            'px-6 pt-7 pb-6 text-center',
            ready && 'bg-brand-saffron text-brand-ink',
            cancelled && 'bg-destructive/10'
          )}
        >
          <span
            className={cn(
              'mx-auto flex size-16 items-center justify-center rounded-2xl',
              ready
                ? 'bg-brand-ink text-brand-saffron'
                : cancelled
                  ? 'bg-destructive text-white'
                  : 'bg-primary text-primary-foreground'
            )}
          >
            <StatusIcon
              className={cn(
                'size-8',
                ready && 'motion-safe:animate-[ring_1.2s_ease-in-out_infinite]'
              )}
              aria-hidden='true'
            />
          </span>
          <h2 className='mt-4 font-display text-3xl font-bold'>
            {TRACKING_TITLES[tracking.status]}
          </h2>
          <p role='status' className='mt-2 text-sm leading-relaxed opacity-80'>
            {TRACKING_MESSAGES[tracking.status]}
          </p>
        </section>

        {!cancelled && (
          <div className='px-6 pt-6 pb-7'>
            <div className='relative'>
              <div
                aria-hidden='true'
                className='absolute inset-x-[12.5%] top-4 h-1 rounded-full bg-muted'
              >
                <div
                  className='h-full rounded-full bg-primary transition-[width] duration-700'
                  style={{
                    width: `${(Math.max(current, 0) / (TRACKING_STEPS.length - 1)) * 100}%`,
                  }}
                />
              </div>
              <ol className='relative grid grid-cols-4 text-center text-xs'>
                {TRACKING_STEPS.map((step, index) => {
                  const done = index <= current
                  const isCurrent = index === current
                  return (
                    <li
                      key={step.status}
                      className='flex flex-col items-center gap-2'
                    >
                      <span
                        aria-current={isCurrent ? 'step' : undefined}
                        className={cn(
                          'relative flex size-9 items-center justify-center rounded-full border-2 bg-card font-display text-sm font-bold transition-colors',
                          done
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-muted text-muted-foreground'
                        )}
                      >
                        {isCurrent && !isFinished(tracking.status) && (
                          <span
                            aria-hidden='true'
                            className='absolute inset-0 rounded-full bg-primary/40 motion-safe:animate-ping'
                          />
                        )}
                        <span className='relative'>
                          {done ? <Check className='size-4' /> : index + 1}
                        </span>
                      </span>
                      <span
                        className={cn(
                          'leading-tight',
                          done ? 'font-semibold' : 'text-muted-foreground'
                        )}
                      >
                        {step.label}
                      </span>
                    </li>
                  )
                })}
              </ol>
            </div>
          </div>
        )}

        <section className='ticket-cut px-6 pt-6 pb-6'>
          <div className='flex items-baseline justify-between gap-3'>
            <p className='font-display text-xl font-bold'>
              {tracking.orderType === 'DINE_IN' && tracking.tableNumber
                ? `Table ${tracking.tableNumber}`
                : 'À emporter'}
            </p>
            <p className='text-muted-foreground'>
              Commande n°{' '}
              <span
                className='font-display text-xl font-bold text-foreground'
                data-testid='order-number'
              >
                {tracking.orderNumber}
              </span>
            </p>
          </div>
          <ul className='mt-4 space-y-2'>
            {tracking.lines.map((line) => (
              <li key={line.dishName}>
                <span className='font-bold'>{line.quantity} ×</span>{' '}
                {line.dishName}
              </li>
            ))}
          </ul>
          <p className='mt-5 flex items-baseline justify-between border-t border-dashed pt-4 font-display text-xl font-bold'>
            <span>Total</span>
            <span>{formatXof(tracking.totalAmount)}</span>
          </p>
          <p className='mt-1 text-xs text-muted-foreground'>
            À régler directement auprès du restaurant.
          </p>
        </section>
      </article>

      {remembered?.qrToken && !cancelled && (
        <ServiceButtons qrToken={remembered.qrToken} />
      )}
    </div>
  )
}

const SERVICE_ACTIONS: {
  type: ServiceCallType
  label: string
  success: string
  icon: typeof BellRing
}[] = [
  {
    type: 'CALL_WAITER',
    label: 'Appeler un serveur',
    success: 'Un serveur arrive.',
    icon: BellRing,
  },
  {
    type: 'REQUEST_BILL',
    label: 'Demander l’addition',
    success: 'L’addition arrive.',
    icon: Receipt,
  },
]

function ServiceButtons({ qrToken }: { qrToken: string }) {
  const call = useServiceCall()
  return (
    <div className='grid grid-cols-2 gap-3'>
      {SERVICE_ACTIONS.map(({ type, label, success, icon: Icon }) => (
        <Button
          key={type}
          variant='outline'
          className='h-14 flex-col gap-0.5 rounded-2xl bg-card text-sm font-semibold'
          disabled={call.isPending}
          onClick={() =>
            call.mutate(
              { qrToken, type },
              { onSuccess: () => toast.success(success) }
            )
          }
        >
          <Icon /> {label}
        </Button>
      ))}
    </div>
  )
}
