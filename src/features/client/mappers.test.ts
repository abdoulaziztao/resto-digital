import { describe, expect, it } from 'vitest'
import { type CartLine } from './cart/cart-reducer'
import { buildOrderRequest, customerNameProblem } from './mappers'
import { type OrderContext } from './schemas'

const table: OrderContext = {
  mode: 'table',
  restaurantId: 'r1',
  qrToken: 'tok',
  tableNumber: '4',
}
const takeaway: OrderContext = { mode: 'takeaway', restaurantId: 'r1' }
const lines: CartLine[] = [
  {
    dishId: 'd1',
    name: 'Riz',
    price: 1500,
    quantity: 2,
    note: '  sans piment ',
  },
  { dishId: 'd2', name: 'Jus', price: 500, quantity: 1, note: '   ' },
]

describe('buildOrderRequest', () => {
  it('commande sur place : qrToken, pas de restaurantId, nom facultatif', () => {
    expect(buildOrderRequest(table, lines, '')).toEqual({
      orderType: 'DINE_IN',
      qrToken: 'tok',
      lines: [
        { dishId: 'd1', quantity: 2, note: 'sans piment' },
        { dishId: 'd2', quantity: 1 },
      ],
    })
  })

  it('commande à emporter : restaurantId et nom', () => {
    const request = buildOrderRequest(takeaway, lines, ' Awa ')
    expect(request).toMatchObject({
      orderType: 'TAKE_AWAY',
      restaurantId: 'r1',
      customerName: 'Awa',
    })
    expect(request).not.toHaveProperty('qrToken')
  })
})

describe('customerNameProblem', () => {
  it('exige un nom à emporter', () => {
    expect(customerNameProblem(takeaway, '  ')).toMatch(/nom/)
    expect(customerNameProblem(takeaway, 'Awa')).toBeNull()
  })
  it('nom facultatif sur place, mais limité à 80 caractères', () => {
    expect(customerNameProblem(table, '')).toBeNull()
    expect(customerNameProblem(table, 'a'.repeat(81))).toMatch(/80/)
  })
})
