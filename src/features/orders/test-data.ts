import { type Order } from './schemas'

/** Fabrique une commande valide ; les tests ne précisent que ce qui compte pour eux. */
export function buildOrder(overrides: Partial<Order> = {}): Order {
  return {
    id: 'o-1',
    orderType: 'DINE_IN',
    orderStatus: 'PENDING',
    tableNumber: '4',
    customerName: 'Awa',
    totalAmount: 5500,
    paid: false,
    createdAt: '2026-12-20T10:00:00Z',
    orderNumber: 12,
    lines: [
      {
        id: 'l-1',
        dishName: 'Poulet braisé',
        quantity: 2,
        unitPrice: 2500,
        note: 'sans piment',
        guestName: null,
      },
      {
        id: 'l-2',
        dishName: 'Bissap',
        quantity: 1,
        unitPrice: 500,
        note: null,
        guestName: null,
      },
    ],
    ...overrides,
  }
}
