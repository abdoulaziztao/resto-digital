import { z } from 'zod'
import { type CartLine } from './cart-reducer'

const cartLinesSchema = z.array(
  z.object({
    dishId: z.string(),
    name: z.string(),
    price: z.number(),
    quantity: z.number().int().positive(),
    note: z.string(),
  })
)

const keyFor = (restaurantId: string) => `resto-digital.cart.${restaurantId}`

/** Panier gardé sur l'appareil : il survit à un rechargement de page. Toujours tolérant aux erreurs. */
export function loadCart(restaurantId: string): CartLine[] {
  try {
    const raw = localStorage.getItem(keyFor(restaurantId))
    if (!raw) return []
    const parsed = cartLinesSchema.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : []
  } catch {
    return []
  }
}

export function saveCart(restaurantId: string, lines: CartLine[]): void {
  try {
    if (lines.length === 0) localStorage.removeItem(keyFor(restaurantId))
    else localStorage.setItem(keyFor(restaurantId), JSON.stringify(lines))
  } catch {
    // le panier reste en mémoire, il ne survivra juste pas à un rechargement
  }
}
