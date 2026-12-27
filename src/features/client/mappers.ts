import { type CartLine } from './cart/cart-reducer'
import { type OrderContext } from './schemas'

/** Corps de POST /api/orders (OrderRequest du backend). */
interface OrderRequest {
  orderType: 'DINE_IN' | 'TAKE_AWAY'
  qrToken?: string
  restaurantId?: string
  customerName?: string
  lines: { dishId: string; quantity: number; note?: string }[]
}

export function buildOrderRequest(
  context: OrderContext,
  lines: CartLine[],
  customerName: string
): OrderRequest {
  const name = customerName.trim()
  const requestLines = lines.map((line) => ({
    dishId: line.dishId,
    quantity: line.quantity,
    ...(line.note.trim() ? { note: line.note.trim() } : {}),
  }))

  return context.mode === 'table'
    ? {
        orderType: 'DINE_IN',
        qrToken: context.qrToken,
        ...(name ? { customerName: name } : {}),
        lines: requestLines,
      }
    : {
        orderType: 'TAKE_AWAY',
        restaurantId: context.restaurantId,
        customerName: name,
        lines: requestLines,
      }
}

/** Le nom est obligatoire pour une commande à emporter (règle du backend), facultatif sur place. */
export function customerNameProblem(
  context: OrderContext,
  customerName: string
): string | null {
  const name = customerName.trim()
  if (context.mode === 'takeaway' && !name)
    return 'Indiquez votre nom pour que nous puissions vous appeler.'
  if (name.length > 80) return '80 caractères maximum.'
  return null
}
