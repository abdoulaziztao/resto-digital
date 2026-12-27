import { useEffect, useMemo, useReducer } from 'react'
import { CartContext, type CartValue } from './cart-context'
import { cartCount, cartReducer, cartTotal } from './cart-reducer'
import { loadCart, saveCart } from './cart-storage'

export function CartProvider({
  restaurantId,
  children,
}: {
  restaurantId: string
  children: React.ReactNode
}) {
  const [lines, dispatch] = useReducer(cartReducer, restaurantId, loadCart)

  useEffect(() => saveCart(restaurantId, lines), [restaurantId, lines])

  const value = useMemo<CartValue>(
    () => ({
      lines,
      count: cartCount(lines),
      total: cartTotal(lines),
      quantityOf: (dishId) =>
        lines.find((line) => line.dishId === dishId)?.quantity ?? 0,
      add: (dish) => dispatch({ type: 'add', dish }),
      setQuantity: (dishId, quantity) =>
        dispatch({ type: 'setQuantity', dishId, quantity }),
      setNote: (dishId, note) => dispatch({ type: 'setNote', dishId, note }),
      clear: () => dispatch({ type: 'clear' }),
      sync: (dishes) => dispatch({ type: 'sync', dishes }),
    }),
    [lines]
  )

  return <CartContext value={value}>{children}</CartContext>
}
