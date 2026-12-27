import { toApiError } from '@/lib/api/errors'
import { useCountdown } from './use-countdown'

/**
 * Blocage temporaire après un 429 : `handleError(error)` démarre le compte à rebours
 * et renvoie true si l'erreur en était un (l'appelant n'a alors rien d'autre à afficher).
 */
export function useRateLimitLock(fallbackSeconds = 60) {
  const countdown = useCountdown()

  return {
    remaining: countdown.remaining,
    locked: countdown.remaining > 0,
    handleError(error: unknown): boolean {
      const apiError = toApiError(error)
      if (!apiError.isRateLimited) return false
      countdown.start(apiError.retryAfterSeconds ?? fallbackSeconds)
      return true
    },
  }
}
