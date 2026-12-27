import { createContext } from 'react'
import { type CartLine } from './cart-reducer'

type DishInfo = { id: string; name: string; price: number }

export interface CartValue {
  lines: CartLine[]
  count: number
  total: number
  quantityOf: (dishId: string) => number
  add: (dish: DishInfo) => void
  setQuantity: (dishId: string, quantity: number) => void
  setNote: (dishId: string, note: string) => void
  clear: () => void
  sync: (dishes: Map<string, { name: string; price: number }>) => void
}

export const CartContext = createContext<CartValue | null>(null)
