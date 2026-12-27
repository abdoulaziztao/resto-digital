import { ShoppingBag } from 'lucide-react'
import { type Order } from '../schemas'

/** Pastille d'emplacement, à gauche de la carte : repérable de loin sans être énorme. */
export function PlaceTile({ order }: { order: Order }) {
  if (order.orderType === 'DINE_IN' && order.tableNumber)
    return (
      <span className='flex size-14 shrink-0 flex-col items-center justify-center rounded-xl bg-brand-ink text-white'>
        <span className='sr-only'>Table {order.tableNumber}</span>
        <span
          aria-hidden='true'
          className='text-[10px] leading-none text-white/70'
        >
          Table
        </span>
        <span
          aria-hidden='true'
          className='mt-0.5 font-display text-2xl leading-none font-bold text-brand-saffron'
        >
          {order.tableNumber}
        </span>
      </span>
    )
  return (
    <span className='flex size-14 shrink-0 flex-col items-center justify-center gap-1 rounded-xl bg-primary text-primary-foreground'>
      <ShoppingBag className='size-5' aria-hidden='true' />
      <span className='text-[10px] leading-none'>Emporter</span>
    </span>
  )
}
