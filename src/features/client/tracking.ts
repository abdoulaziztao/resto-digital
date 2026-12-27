import { type OrderStatus } from '@/features/orders/schemas'

/** Étapes vues par le client (SERVED = commande terminée). */
export const TRACKING_STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'PENDING', label: 'Reçue' },
  { status: 'PREPARING', label: 'En préparation' },
  { status: 'READY', label: 'Prête' },
  { status: 'SERVED', label: 'Servie' },
]

export const TRACKING_MESSAGES: Record<OrderStatus, string> = {
  PENDING:
    'Votre commande a bien été envoyée. Le restaurant va la prendre en charge.',
  PREPARING: 'Votre commande est en cours de préparation.',
  READY: 'Votre commande vous attend.',
  SERVED: 'Bon appétit !',
  CANCELLED: 'Cette commande a été annulée par le restaurant.',
}

export const TRACKING_TITLES: Record<OrderStatus, string> = {
  PENDING: 'Commande envoyée',
  PREPARING: 'En préparation',
  READY: 'C’est prêt !',
  SERVED: 'Bon appétit !',
  CANCELLED: 'Commande annulée',
}

/** Index de l'étape en cours, ou -1 si la commande est annulée. */
export function currentStepIndex(status: OrderStatus): number {
  return TRACKING_STEPS.findIndex((step) => step.status === status)
}

/** Le suivi s'arrête quand la commande est terminée ou annulée. */
export function isFinished(status: OrderStatus): boolean {
  return status === 'SERVED' || status === 'CANCELLED'
}

export const TRACKING_POLL_MS = 5000
