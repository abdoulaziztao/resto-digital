import { useReducer, useState } from 'react'
import { Plus } from 'lucide-react'
import { formatXof } from '@/lib/format'
import {
  cartCount,
  cartReducer,
  cartTotal,
  type CartLine,
} from '@/features/client/cart/cart-reducer'
import { QuantityStepper } from '@/features/client/components/dish-row'
import { DEMO_DISHES, DEMO_TABLE, FIRST_DEMO_ORDER } from '../content'

interface Ticket {
  number: number
  lines: CartLine[]
  total: number
}

const MAX_TICKETS = 3

/**
 * Démonstration jouable : le visiteur commande depuis un faux téléphone
 * et voit le ticket arriver en cuisine, comme pour un vrai restaurant.
 */
export function HeroDemo() {
  const [lines, dispatch] = useReducer(cartReducer, [])
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [nextNumber, setNextNumber] = useState(FIRST_DEMO_ORDER)

  const quantityOf = (id: string) =>
    lines.find((line) => line.dishId === id)?.quantity ?? 0

  function send() {
    if (lines.length === 0) return
    setTickets((current) =>
      [
        { number: nextNumber, lines, total: cartTotal(lines) },
        ...current,
      ].slice(0, MAX_TICKETS)
    )
    setNextNumber((n) => n + 1)
    dispatch({ type: 'clear' })
  }

  return (
    <div className='grid gap-6 rounded-2xl bg-(--ink) p-5 text-white sm:grid-cols-[17rem_1fr] sm:p-7'>
      {/* Téléphone du client */}
      <section
        aria-label='Téléphone du client'
        className='mx-auto w-full max-w-72 self-start rounded-[1.75rem] border-4 border-white/15 bg-(--chalk) p-4 text-(--ink)'
      >
        <p className='font-display text-lg font-semibold'>Chez Awa</p>
        <p className='mb-3 text-sm text-(--ash)'>Table {DEMO_TABLE}</p>
        <ul className='divide-y divide-(--rule)'>
          {DEMO_DISHES.map((dish) => {
            const quantity = quantityOf(dish.id)
            return (
              <li
                key={dish.id}
                className='flex items-center justify-between gap-2 py-2.5'
              >
                <div>
                  <p className='text-sm font-semibold'>{dish.name}</p>
                  <p className='text-sm text-(--ash)'>
                    {formatXof(dish.price)}
                  </p>
                </div>
                {quantity === 0 ? (
                  <button
                    type='button'
                    aria-label={`Ajouter ${dish.name}`}
                    className='flex size-8 items-center justify-center rounded-lg bg-(--ink) text-white hover:bg-(--leaf)'
                    onClick={() => dispatch({ type: 'add', dish })}
                  >
                    <Plus className='size-4' />
                  </button>
                ) : (
                  <QuantityStepper
                    name={dish.name}
                    quantity={quantity}
                    onChange={(q) =>
                      dispatch({
                        type: 'setQuantity',
                        dishId: dish.id,
                        quantity: q,
                      })
                    }
                  />
                )}
              </li>
            )
          })}
        </ul>
        <button
          type='button'
          disabled={lines.length === 0}
          onClick={send}
          className='mt-3 w-full rounded-lg bg-(--saffron) px-3 py-2.5 text-sm font-semibold text-(--ink) transition-colors hover:bg-[#e9a91a] disabled:cursor-not-allowed disabled:bg-(--rule) disabled:text-(--ash)'
        >
          {lines.length === 0
            ? 'Choisis un plat'
            : `Envoyer la commande · ${formatXof(cartTotal(lines))}`}
        </button>
        {cartCount(lines) > 0 && (
          <p className='sr-only' aria-live='polite'>
            {cartCount(lines)} article(s) dans le panier
          </p>
        )}
      </section>

      {/* Écran de la cuisine */}
      <section aria-label='Écran de la cuisine' className='min-w-0'>
        <p className='font-display text-lg font-semibold'>En cuisine</p>
        {tickets.length === 0 ? (
          <p className='mt-2 max-w-xs text-sm text-white/70'>
            Ajoute des plats sur le téléphone, puis envoie la commande : elle
            arrive ici, comme dans ton restaurant.
          </p>
        ) : (
          <ul className='mt-3 space-y-3' data-testid='demo-tickets'>
            {tickets.map((ticket, index) => (
              <li
                key={ticket.number}
                className='rounded-lg bg-(--chalk) p-3.5 text-(--ink)'
              >
                <div className='flex flex-wrap items-center justify-between gap-x-2 gap-y-1'>
                  <p className='text-sm font-semibold'>
                    Table {DEMO_TABLE} · Commande n° {ticket.number}
                  </p>
                  {index === 0 && (
                    <span className='rounded bg-(--saffron) px-2 py-0.5 text-xs font-semibold'>
                      Nouvelle
                    </span>
                  )}
                </div>
                <ul className='mt-1.5 text-sm text-(--ash)'>
                  {ticket.lines.map((line) => (
                    <li key={line.dishId}>
                      {line.quantity} × {line.name}
                    </li>
                  ))}
                </ul>
                <p className='mt-1.5 text-sm font-semibold'>
                  {formatXof(ticket.total)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
