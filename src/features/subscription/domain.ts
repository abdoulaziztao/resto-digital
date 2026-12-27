import { formatDate } from '@/lib/format'
import { type Subscription } from '@/features/auth/schemas'
import { type Plan } from './schemas'

/** Nombre de jours avant la fin à partir duquel on prévient le propriétaire. */
const WARNING_DAYS = 7

export function isBlocked(
  subscription: Subscription | null | undefined
): boolean {
  return subscription?.state === 'EXPIRED'
}

const days = (n: number) => `${n} jour${n > 1 ? 's' : ''}`

interface Banner {
  tone: 'warning' | 'danger'
  text: string
}

/** Bandeau d'alerte affiché en haut de l'application, ou null s'il n'y a rien à signaler. */
export function bannerFor(
  subscription: Subscription | null | undefined
): Banner | null {
  if (!subscription?.billingEnabled) return null

  if (subscription.state === 'GRACE') {
    const until = subscription.graceEndsAt
      ? ` avant le ${formatDate(subscription.graceEndsAt)}`
      : ''
    return {
      tone: 'danger',
      text: `Ton abonnement est terminé. Renouvelle-le${until} pour ne pas perdre l’accès.`,
    }
  }

  const left = subscription.daysLeft
  if (
    (subscription.state === 'TRIAL' || subscription.state === 'ACTIVE') &&
    left != null &&
    left <= WARNING_DAYS
  ) {
    const subject =
      subscription.state === 'TRIAL' ? 'Ton essai gratuit' : 'Ton abonnement'
    return {
      tone: 'warning',
      text:
        left <= 0
          ? `${subject} se termine aujourd’hui.`
          : `${subject} se termine dans ${days(left)}.`,
    }
  }
  return null
}

export interface StatusSummary {
  title: string
  detail: string
  tone: 'success' | 'warning' | 'danger'
}

/** Résumé de l'état de l'abonnement pour la carte principale de la page. */
export function summarize(
  subscription: Subscription,
  planName?: string
): StatusSummary {
  const end = subscription.endsAt ? formatDate(subscription.endsAt) : null
  const left = subscription.daysLeft

  if (!subscription.billingEnabled) {
    return {
      title: 'Accès gratuit',
      detail:
        'Pendant le lancement, aucun paiement n’est demandé. Profite de toutes les fonctions.',
      tone: 'success',
    }
  }
  switch (subscription.state) {
    case 'TRIAL':
      return {
        title: 'Essai gratuit',
        detail: end
          ? `Jusqu’au ${end}${left != null ? ` (${days(Math.max(left, 0))} restants)` : ''}.`
          : 'En cours.',
        tone: left != null && left <= WARNING_DAYS ? 'warning' : 'success',
      }
    case 'ACTIVE':
      return {
        title: planName ? `Abonnement actif · ${planName}` : 'Abonnement actif',
        detail: end
          ? `Valable jusqu’au ${end}${left != null ? ` (${days(Math.max(left, 0))} restants)` : ''}.`
          : 'En cours.',
        tone: left != null && left <= WARNING_DAYS ? 'warning' : 'success',
      }
    case 'GRACE':
      return {
        title: 'Abonnement terminé',
        detail: subscription.graceEndsAt
          ? `Tu gardes l’accès jusqu’au ${formatDate(subscription.graceEndsAt)}. Renouvelle pour ne pas être bloqué.`
          : 'Renouvelle pour ne pas être bloqué.',
        tone: 'danger',
      }
    case 'EXPIRED':
      return {
        title: 'Accès suspendu',
        detail:
          'Ton abonnement a expiré. Tes clients ne peuvent plus commander. Renouvelle pour tout retrouver.',
        tone: 'danger',
      }
  }
}

export interface PlanOffer extends Plan {
  perMonth: number
  /** Économie par rapport à des mois payés au tarif du plan mensuel, 0 s'il n'y en a pas. */
  savings: number
}

/** Ajoute à chaque formule son prix par mois et l'économie réalisée par rapport au mensuel. */
export function planOffers(plans: Plan[]): PlanOffer[] {
  const monthly = plans.find((p) => p.durationMonths === 1)
  return [...plans]
    .sort((a, b) => a.durationMonths - b.durationMonths)
    .map((plan) => ({
      ...plan,
      perMonth: Math.round(plan.priceXof / plan.durationMonths),
      savings: monthly
        ? Math.max(0, monthly.priceXof * plan.durationMonths - plan.priceXof)
        : 0,
    }))
}

/** Lien WhatsApp avec le message déjà écrit ; null si aucun numéro n'est configuré. */
export function whatsappUrl(
  number: string | undefined,
  message: string
): string | null {
  return number
    ? `https://wa.me/${number}?text=${encodeURIComponent(message)}`
    : null
}

export function subscribeMessage(
  restaurantName: string,
  planName: string
): string {
  return `Bonjour, je souhaite souscrire à la formule « ${planName} » pour mon restaurant « ${restaurantName} ».`
}
