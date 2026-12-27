import { describe, expect, it } from 'vitest'
import {
  cartCount,
  cartReducer,
  cartTotal,
  MAX_QUANTITY,
  type CartLine,
} from './cart-reducer'

const riz = { id: 'd1', name: 'Riz gras', price: 1500 }
const line = (over: Partial<CartLine> = {}): CartLine => ({
  dishId: 'd1',
  name: 'Riz gras',
  price: 1500,
  quantity: 1,
  note: '',
  ...over,
})

describe('cartReducer', () => {
  it('ajoute un nouveau plat avec quantité 1', () => {
    expect(cartReducer([], { type: 'add', dish: riz })).toEqual([line()])
  })

  it('incrémente un plat déjà présent, plafonné à la limite du backend', () => {
    const once = cartReducer([line()], { type: 'add', dish: riz })
    expect(once[0].quantity).toBe(2)
    const max = cartReducer([line({ quantity: MAX_QUANTITY })], {
      type: 'add',
      dish: riz,
    })
    expect(max[0].quantity).toBe(MAX_QUANTITY)
  })

  it('retire le plat quand la quantité tombe à 0', () => {
    expect(
      cartReducer([line()], { type: 'setQuantity', dishId: 'd1', quantity: 0 })
    ).toEqual([])
  })

  it('plafonne la quantité saisie', () => {
    const result = cartReducer([line()], {
      type: 'setQuantity',
      dishId: 'd1',
      quantity: 99,
    })
    expect(result[0].quantity).toBe(MAX_QUANTITY)
  })

  it('met à jour la note', () => {
    expect(
      cartReducer([line()], {
        type: 'setNote',
        dishId: 'd1',
        note: 'sans piment',
      })[0].note
    ).toBe('sans piment')
  })

  it('vide le panier', () => {
    expect(cartReducer([line()], { type: 'clear' })).toEqual([])
  })

  it('synchronise avec le menu : retire les plats disparus, met à jour prix et noms', () => {
    const lines = [line(), line({ dishId: 'd2', name: 'Vieux plat' })]
    const dishes = new Map([['d1', { name: 'Riz gras maison', price: 1800 }]])
    expect(cartReducer(lines, { type: 'sync', dishes })).toEqual([
      line({ name: 'Riz gras maison', price: 1800 }),
    ])
  })

  it('synchronisation sans changement : renvoie le même tableau (pas de re-rendu en boucle)', () => {
    const lines = [line()]
    const dishes = new Map([['d1', { name: 'Riz gras', price: 1500 }]])
    expect(cartReducer(lines, { type: 'sync', dishes })).toBe(lines)
  })

  it('calcule nombre de plats et total', () => {
    const lines = [
      line({ quantity: 2 }),
      line({ dishId: 'd2', price: 500, quantity: 3 }),
    ]
    expect(cartCount(lines)).toBe(5)
    expect(cartTotal(lines)).toBe(4500)
  })
})
