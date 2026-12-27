export const MAX_QUANTITY = 20 // même limite que le backend (20 par plat)

export interface CartLine {
  dishId: string
  name: string
  /** Prix au moment de l'ajout, pour l'affichage. Le backend recalcule toujours le vrai total. */
  price: number
  quantity: number
  note: string
}

type DishInfo = { id: string; name: string; price: number }

type CartAction =
  | { type: 'add'; dish: DishInfo }
  | { type: 'setQuantity'; dishId: string; quantity: number }
  | { type: 'setNote'; dishId: string; note: string }
  | { type: 'clear' }
  /** Aligne le panier sur le menu actuel : retire les plats disparus, met à jour noms et prix. */
  | { type: 'sync'; dishes: Map<string, { name: string; price: number }> }

export function cartReducer(lines: CartLine[], action: CartAction): CartLine[] {
  switch (action.type) {
    case 'add': {
      const existing = lines.find((line) => line.dishId === action.dish.id)
      if (!existing) {
        return [
          ...lines,
          {
            dishId: action.dish.id,
            name: action.dish.name,
            price: action.dish.price,
            quantity: 1,
            note: '',
          },
        ]
      }
      return lines.map((line) =>
        line.dishId === action.dish.id
          ? { ...line, quantity: Math.min(MAX_QUANTITY, line.quantity + 1) }
          : line
      )
    }
    case 'setQuantity': {
      const quantity = Math.min(MAX_QUANTITY, Math.floor(action.quantity))
      if (quantity <= 0)
        return lines.filter((line) => line.dishId !== action.dishId)
      return lines.map((line) =>
        line.dishId === action.dishId ? { ...line, quantity } : line
      )
    }
    case 'setNote':
      return lines.map((line) =>
        line.dishId === action.dishId ? { ...line, note: action.note } : line
      )
    case 'clear':
      return []
    case 'sync': {
      const synced = lines.flatMap((line) => {
        const current = action.dishes.get(line.dishId)
        return current
          ? [{ ...line, name: current.name, price: current.price }]
          : []
      })
      // Même référence si rien n'a changé : évite de redéclencher des rendus pour rien
      const unchanged =
        synced.length === lines.length &&
        synced.every(
          (line, i) =>
            line.name === lines[i].name && line.price === lines[i].price
        )
      return unchanged ? lines : synced
    }
  }
}

export const cartCount = (lines: CartLine[]) =>
  lines.reduce((sum, line) => sum + line.quantity, 0)

export const cartTotal = (lines: CartLine[]) =>
  lines.reduce((sum, line) => sum + line.price * line.quantity, 0)
