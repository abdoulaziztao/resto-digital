import { describe, expect, it } from 'vitest'
import {
  canCancel,
  groupByStatus,
  isActive,
  orderPlace,
  summarizeDay,
  urgencyOf,
} from './domain'
import { buildOrder } from './test-data'

describe('isActive (même règle que le backend)', () => {
  it.each([
    ['PENDING', false, true],
    ['PREPARING', true, true],
    ['READY', false, true],
    ['SERVED', false, true], // servie mais pas payée : reste à encaisser
    ['SERVED', true, false], // servie et payée : terminée
    ['CANCELLED', false, false],
    ['CANCELLED', true, false],
  ] as const)('%s, payée=%s -> %s', (orderStatus, paid, expected) => {
    expect(isActive(buildOrder({ orderStatus, paid }))).toBe(expected)
  })
})

describe('canCancel', () => {
  it("n'autorise l'annulation qu'avant que la commande soit prête", () => {
    expect(canCancel(buildOrder({ orderStatus: 'PENDING' }))).toBe(true)
    expect(canCancel(buildOrder({ orderStatus: 'PREPARING' }))).toBe(true)
    expect(canCancel(buildOrder({ orderStatus: 'READY' }))).toBe(false)
    expect(canCancel(buildOrder({ orderStatus: 'SERVED' }))).toBe(false)
  })
})

describe('groupByStatus', () => {
  it('range par statut, les plus anciennes en premier', () => {
    const recent = buildOrder({ id: 'a', createdAt: '2026-12-20T10:10:00Z' })
    const old = buildOrder({ id: 'b', createdAt: '2026-12-20T10:00:00Z' })
    const cooking = buildOrder({ id: 'c', orderStatus: 'PREPARING' })

    const groups = groupByStatus([recent, cooking, old])

    expect(groups.PENDING.map((o) => o.id)).toEqual(['b', 'a'])
    expect(groups.PREPARING.map((o) => o.id)).toEqual(['c'])
  })
})

describe('orderPlace', () => {
  it('décrit où va la commande', () => {
    expect(orderPlace(buildOrder({ tableNumber: '7' }))).toBe('Table 7')
    expect(
      orderPlace(buildOrder({ orderType: 'TAKE_AWAY', tableNumber: null }))
    ).toBe('À emporter')
    expect(orderPlace(buildOrder({ tableNumber: null }))).toBe('Sur place')
  })
})

describe('urgencyOf', () => {
  const at = (minutes: number) =>
    new Date(new Date('2026-12-20T10:00:00Z').getTime() + minutes * 60_000)

  it.each([
    [9, 'normal'],
    [10, 'late'],
    [19, 'late'],
    [20, 'very-late'],
  ] as const)(
    'commande en préparation depuis %s min -> %s',
    (minutes, expected) => {
      const order = buildOrder({ orderStatus: 'PREPARING' })
      expect(urgencyOf(order, at(minutes))).toBe(expected)
    }
  )

  it('ignore les commandes déjà prêtes ou servies, même anciennes', () => {
    expect(urgencyOf(buildOrder({ orderStatus: 'READY' }), at(60))).toBe(
      'normal'
    )
    expect(urgencyOf(buildOrder({ orderStatus: 'SERVED' }), at(60))).toBe(
      'normal'
    )
  })
})

describe('summarizeDay', () => {
  it('compte les ventes et garde les annulées à part', () => {
    const summary = summarizeDay([
      buildOrder({
        id: 'a',
        orderStatus: 'SERVED',
        paid: true,
        totalAmount: 5000,
      }),
      buildOrder({
        id: 'b',
        orderStatus: 'SERVED',
        paid: true,
        totalAmount: 2500,
      }),
      buildOrder({ id: 'c', orderStatus: 'CANCELLED', totalAmount: 9000 }),
    ])
    expect(summary).toEqual({
      completed: 2,
      cancelled: 1,
      revenue: 7500,
      averageBasket: 3750,
    })
  })

  it('ne divise pas par zéro quand il n’y a aucune vente', () => {
    expect(summarizeDay([])).toEqual({
      completed: 0,
      cancelled: 0,
      revenue: 0,
      averageBasket: 0,
    })
  })
})
