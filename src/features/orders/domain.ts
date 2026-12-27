import { type Order, type OrderStatus } from './schemas'

/**
 * Règles métier des commandes (miroir de celles du backend, OrderService).
 * Le backend reste l'autorité : ces règles servent à n'afficher que les
 * actions possibles. Pur TypeScript, sans React : facile à tester.
 */

export const BOARD_COLUMNS: {
  status: OrderStatus
  title: string
  /** Libellé court pour la barre d'onglets (écrans étroits) */
  tab: string
  empty: string
}[] = [
  {
    status: 'PENDING',
    title: 'Nouvelles',
    tab: 'Nouvelles',
    empty: 'Aucune nouvelle commande',
  },
  {
    status: 'PREPARING',
    title: 'En préparation',
    tab: 'Cuisine',
    empty: 'Rien en cuisine',
  },
  {
    status: 'READY',
    title: 'Prêtes',
    tab: 'Prêtes',
    empty: 'Aucune commande prête',
  },
  {
    status: 'SERVED',
    title: 'Servies, à encaisser',
    tab: 'À encaisser',
    empty: 'Rien à encaisser',
  },
]

export const NEXT_STEP: Partial<
  Record<OrderStatus, { status: OrderStatus; label: string }>
> = {
  PENDING: { status: 'PREPARING', label: 'Préparer' },
  PREPARING: { status: 'READY', label: 'Prête' },
  READY: { status: 'SERVED', label: 'Servie' },
}

const CANCELLABLE: OrderStatus[] = ['PENDING', 'PREPARING']

export function canCancel(order: Order): boolean {
  return CANCELLABLE.includes(order.orderStatus)
}

/** Une commande reste à l'écran tant qu'elle n'est ni annulée, ni (servie ET payée). */
export function isActive(order: Order): boolean {
  if (order.orderStatus === 'CANCELLED') return false
  return !(order.orderStatus === 'SERVED' && order.paid)
}

export function groupByStatus(orders: Order[]): Record<OrderStatus, Order[]> {
  const groups: Record<OrderStatus, Order[]> = {
    PENDING: [],
    PREPARING: [],
    READY: [],
    SERVED: [],
    CANCELLED: [],
  }
  // Les plus anciennes d'abord : ce sont celles qui attendent depuis le plus longtemps
  const sorted = [...orders].sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt)
  )
  for (const order of sorted) groups[order.orderStatus].push(order)
  return groups
}

export function orderPlace(order: Order): string {
  if (order.orderType === 'TAKE_AWAY') return 'À emporter'
  return order.tableNumber ? `Table ${order.tableNumber}` : 'Sur place'
}

/** Attente à partir de laquelle une commande doit attirer l'œil de la cuisine. */
const LATE_AFTER_MINUTES = 10
const VERY_LATE_AFTER_MINUTES = 20

export type Urgency = 'normal' | 'late' | 'very-late'

/**
 * Urgence d'une commande à traiter, selon son attente.
 * Seules les commandes pas encore prêtes sont concernées : une commande prête ou servie n'a plus de retard cuisine.
 */
export function urgencyOf(order: Order, now: Date): Urgency {
  if (order.orderStatus !== 'PENDING' && order.orderStatus !== 'PREPARING')
    return 'normal'
  const minutes = (now.getTime() - new Date(order.createdAt).getTime()) / 60_000
  if (minutes >= VERY_LATE_AFTER_MINUTES) return 'very-late'
  if (minutes >= LATE_AFTER_MINUTES) return 'late'
  return 'normal'
}

export interface DaySummary {
  /** Commandes servies et payées */
  completed: number
  /** Annulées : suivies à part, jamais comptées dans le chiffre d'affaires */
  cancelled: number
  revenue: number
  /** Panier moyen arrondi au franc ; 0 s'il n'y a aucune vente */
  averageBasket: number
}

/** Totaux d'une journée à partir de l'historique renvoyé par le backend. */
export function summarizeDay(orders: Order[]): DaySummary {
  const sales = orders.filter((order) => order.orderStatus !== 'CANCELLED')
  const revenue = sales.reduce((sum, order) => sum + order.totalAmount, 0)
  return {
    completed: sales.length,
    cancelled: orders.length - sales.length,
    revenue,
    averageBasket: sales.length === 0 ? 0 : Math.round(revenue / sales.length),
  }
}
