import { useContext } from 'react'
import { CartContext, type CartValue } from './cart-context'

export function useCart(): CartValue {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart doit être utilisé sous <CartProvider>')
  return context
}
