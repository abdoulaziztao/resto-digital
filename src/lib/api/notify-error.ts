import { toast } from 'sonner'
import { toApiError } from './errors'

/** Affiche un message d'erreur lisible, quelle que soit l'origine de l'erreur. */
export function notifyError(error: unknown, id?: string) {
  const { message, status } = toApiError(error)
  // Abonnement expiré : l'écran de blocage l'explique, une notification en plus serait du bruit
  if (status === 402) return
  if (import.meta.env.DEV) console.error(error) // eslint-disable-line no-console
  toast.error(message, id ? { id } : undefined)
}

/** Pour les formulaires qui affichent eux-mêmes le blocage 429 (avec compte à rebours). */
export function notifyUnlessRateLimited(error: unknown) {
  if (!toApiError(error).isRateLimited) notifyError(error)
}
