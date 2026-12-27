import { isAxiosError } from 'axios'

/**
 * Erreur unique exposée à toute l'application.
 * Les composants ne manipulent jamais AxiosError directement.
 */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number | null,
    readonly details?: unknown,
    /** Pour un 429 : secondes à attendre avant de réessayer, si le serveur l'indique. */
    readonly retryAfterSeconds: number | null = null
  ) {
    super(message)
    this.name = 'ApiError'
  }

  get isUnauthorized() {
    return this.status === 401
  }

  get isRateLimited() {
    return this.status === 429
  }

  /** Code métier optionnel renvoyé par le backend (ex. EMAIL_NOT_VERIFIED). */
  get code(): string | null {
    const body = this.details
    if (body && typeof body === 'object' && 'code' in body) {
      const { code } = body as { code: unknown }
      return typeof code === 'string' ? code : null
    }
    return null
  }

  get isNetworkError() {
    return this.status === null
  }
}

const DEFAULT_MESSAGE = 'Une erreur est survenue. Réessaie dans un instant.'
const NETWORK_MESSAGE =
  'Impossible de joindre le serveur. Vérifie ta connexion internet.'

function extractMessage(data: unknown): string | null {
  if (!data || typeof data !== 'object') return null
  const body = data as Record<string, unknown>
  for (const key of ['message', 'error', 'title', 'detail']) {
    const value = body[key]
    if (typeof value === 'string' && value.trim()) return value
  }
  return null
}

/**
 * Durée d'attente d'un 429. On lit d'abord l'en-tête Retry-After (précis).
 * Il n'est lisible par le navigateur que si le backend l'expose en CORS ;
 * à défaut, on retrouve la durée dans le message ("dans 14 minutes", "dans 30 secondes").
 */
function parseRetryAfter(
  headerValue: unknown,
  message: string | null
): number | null {
  const fromHeader = Number(headerValue)
  if (Number.isFinite(fromHeader) && fromHeader > 0)
    return Math.ceil(fromHeader)

  const match = message ? /(\d+)\s*(minute|seconde)/i.exec(message) : null
  if (!match) return null
  const amount = Number(match[1])
  return match[2].toLowerCase().startsWith('minute') ? amount * 60 : amount
}

/** Convertit n'importe quelle erreur en ApiError. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error

  if (isAxiosError(error)) {
    if (!error.response) return new ApiError(NETWORK_MESSAGE, null)
    const { status, data, headers } = error.response
    const message = extractMessage(data)
    const retryAfter =
      status === 429 ? parseRetryAfter(headers?.['retry-after'], message) : null
    return new ApiError(message ?? DEFAULT_MESSAGE, status, data, retryAfter)
  }

  return new ApiError(DEFAULT_MESSAGE, null, error)
}
