import { z } from 'zod'

/**
 * Se souvient des commandes passées depuis cet appareil.
 * La page de suivi en a besoin : le backend ne renvoie ni le restaurant ni
 * le QR code de la table, nécessaires pour "appeler un serveur".
 */
const KEY = 'resto-digital.my-orders'
const MAX_REMEMBERED = 10

const recordSchema = z.object({
  orderId: z.string(),
  restaurantId: z.string(),
  qrToken: z.string().optional(),
})
export type RememberedOrder = z.infer<typeof recordSchema>

function readAll(): RememberedOrder[] {
  try {
    const parsed = z
      .array(recordSchema)
      .safeParse(JSON.parse(localStorage.getItem(KEY) ?? '[]'))
    return parsed.success ? parsed.data : []
  } catch {
    return []
  }
}

export function rememberOrder(order: RememberedOrder): void {
  try {
    const others = readAll().filter(
      (existing) => existing.orderId !== order.orderId
    )
    localStorage.setItem(
      KEY,
      JSON.stringify([order, ...others].slice(0, MAX_REMEMBERED))
    )
  } catch {
    // sans stockage, la page de suivi fonctionne quand même (sans les boutons d'appel)
  }
}

export function recallOrder(orderId: string): RememberedOrder | undefined {
  return readAll().find((order) => order.orderId === orderId)
}
