import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Loader2, ShoppingBag } from 'lucide-react'
import { toApiError } from '@/lib/api/errors'
import { formatXof } from '@/lib/format'
import { useCountdown } from '@/hooks/use-countdown'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { RateLimitAlert } from '@/components/rate-limit-alert'
import { useCart } from '../cart/use-cart'
import { usePlaceOrder } from '../hooks'
import { buildOrderRequest, customerNameProblem } from '../mappers'
import { rememberOrder } from '../orders-memory'
import { type OrderContext } from '../schemas'
import { QuantityStepper } from './dish-row'

const DEFAULT_WAIT_SECONDS = 30

export function CartSheet({ scanned }: { scanned: OrderContext }) {
  const cart = useCart()
  const navigate = useNavigate()
  const placeOrder = usePlaceOrder()
  const countdown = useCountdown()

  const [open, setOpen] = useState(false)
  // Table scannée : le client choisit entre manger sur place et emporter.
  // Sans QR (lien « à emporter »), il n'y a pas de choix.
  const [takeaway, setTakeaway] = useState(false)
  const context: OrderContext =
    scanned.mode === 'table' && takeaway
      ? { mode: 'takeaway', restaurantId: scanned.restaurantId }
      : scanned
  const [customerName, setCustomerName] = useState('')
  const [nameError, setNameError] = useState<string | null>(null)
  const [serverError, setServerError] = useState<string | null>(null)

  if (cart.count === 0) return null

  const locked = countdown.remaining > 0
  const nameRequired = context.mode === 'takeaway'

  function submit() {
    const problem = customerNameProblem(context, customerName)
    setNameError(problem)
    if (problem) return
    setServerError(null)

    placeOrder.mutate(buildOrderRequest(context, cart.lines, customerName), {
      onSuccess: (order) => {
        rememberOrder({
          orderId: order.id,
          restaurantId: context.restaurantId,
          qrToken: context.mode === 'table' ? context.qrToken : undefined,
        })
        cart.clear()
        setOpen(false)
        void navigate({ to: '/order/$orderId', params: { orderId: order.id } })
      },
      onError: (error) => {
        const apiError = toApiError(error)
        if (apiError.isRateLimited) {
          countdown.start(apiError.retryAfterSeconds ?? DEFAULT_WAIT_SECONDS)
          return
        }
        setServerError(describeOrderError(apiError.status, apiError.message))
      },
    })
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <div className='pointer-events-none fixed inset-x-0 bottom-0 z-30 px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]'>
        <SheetTrigger asChild>
          <button
            type='button'
            className='client-vitrine pointer-events-auto mx-auto flex h-16 w-full max-w-xl items-center justify-between rounded-2xl bg-brand-ink px-3 text-white shadow-2xl shadow-brand-ink/40 transition-transform active:scale-[0.98]'
          >
            <span className='flex items-center gap-3'>
              <span
                key={cart.count}
                className='flex size-10 items-center justify-center rounded-xl bg-brand-saffron font-display text-lg font-bold text-brand-ink motion-safe:animate-[pop_0.35s_ease-out]'
              >
                {cart.count}
              </span>
              <span className='flex items-center gap-2 font-semibold'>
                <ShoppingBag className='size-5' aria-hidden='true' />
                Voir ma commande
              </span>
            </span>
            <span className='font-display text-lg font-bold'>
              {formatXof(cart.total)}
            </span>
          </button>
        </SheetTrigger>
      </div>

      <SheetContent
        side='bottom'
        className='client-vitrine mx-auto max-h-[92svh] max-w-xl gap-0 rounded-t-3xl'
      >
        <SheetHeader>
          <SheetTitle className='font-display text-2xl font-bold'>
            Ma commande
          </SheetTitle>
          <SheetDescription>
            {context.mode === 'table'
              ? `Table ${context.tableNumber} · à servir sur place`
              : 'À emporter'}
          </SheetDescription>
        </SheetHeader>

        {scanned.mode === 'table' && (
          <div
            role='group'
            aria-label='Mode de commande'
            className='mx-4 mb-3 grid grid-cols-2 gap-1 rounded-xl bg-muted p-1'
          >
            {[
              { value: false, label: 'Sur place' },
              { value: true, label: 'À emporter' },
            ].map((option) => (
              <Button
                key={option.label}
                type='button'
                className='h-11 rounded-lg text-base'
                variant={takeaway === option.value ? 'default' : 'ghost'}
                aria-pressed={takeaway === option.value}
                onClick={() => setTakeaway(option.value)}
              >
                {option.label}
              </Button>
            ))}
          </div>
        )}

        <div className='flex-1 space-y-4 overflow-y-auto px-4 pb-4'>
          <ul className='space-y-3'>
            {cart.lines.map((line) => (
              <li
                key={line.dishId}
                className='space-y-2 rounded-2xl border bg-card p-3'
              >
                <div className='flex items-start justify-between gap-3'>
                  <div className='min-w-0'>
                    <p className='font-medium'>{line.name}</p>
                    <p className='text-xs text-muted-foreground'>
                      {formatXof(line.price)} × {line.quantity}
                    </p>
                  </div>
                  <QuantityStepper
                    name={line.name}
                    quantity={line.quantity}
                    onChange={(quantity) =>
                      cart.setQuantity(line.dishId, quantity)
                    }
                  />
                </div>
                <Input
                  value={line.note}
                  maxLength={200}
                  placeholder='Précision (sans piment, bien cuit…)'
                  aria-label={`Précision pour ${line.name}`}
                  onChange={(event) =>
                    cart.setNote(line.dishId, event.target.value)
                  }
                />
              </li>
            ))}
          </ul>

          <div className='space-y-1.5'>
            <Label htmlFor='customer-name'>
              {nameRequired ? 'Votre nom' : 'Votre nom (facultatif)'}
            </Label>
            <Input
              id='customer-name'
              value={customerName}
              maxLength={80}
              autoComplete='given-name'
              placeholder={
                nameRequired ? 'Pour vous appeler quand c’est prêt' : 'Ex. Awa'
              }
              aria-invalid={Boolean(nameError)}
              onChange={(event) => setCustomerName(event.target.value)}
            />
            {nameError && (
              <p className='text-sm text-destructive'>{nameError}</p>
            )}
          </div>

          {locked && (
            <RateLimitAlert
              remaining={countdown.remaining}
              title='Trop de commandes en cours'
              message='Le restaurant a déjà beaucoup de commandes en attente. Réessayez dans'
            />
          )}
          {serverError && (
            <Alert variant='destructive'>
              <AlertDescription>{serverError}</AlertDescription>
            </Alert>
          )}
        </div>

        <SheetFooter className='border-t'>
          <div className='flex items-center justify-between font-display text-xl font-bold'>
            <span>Total</span>
            <span>{formatXof(cart.total)}</span>
          </div>
          <Button
            size='lg'
            className='h-14 rounded-xl bg-brand-saffron text-base font-bold text-brand-ink hover:bg-brand-saffron/90'
            disabled={placeOrder.isPending || locked}
            onClick={submit}
          >
            {placeOrder.isPending && <Loader2 className='animate-spin' />}
            Envoyer la commande
          </Button>
          <p className='text-center text-xs text-muted-foreground'>
            Le paiement se fait directement auprès du restaurant.
          </p>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

function describeOrderError(status: number | null, message: string): string {
  if (status === null)
    return 'Pas de connexion. Vérifiez internet puis réessayez.'
  if (status === 403)
    return 'Ce restaurant ne prend pas de commandes pour le moment.'
  return message
}
