import { toApiError } from '@/lib/api/errors'

interface ClientProblem {
  title: string
  description: string
}

/** Traduit une erreur d'API en message compréhensible par un client de restaurant. */
export function describeClientError(error: unknown): ClientProblem {
  const apiError = toApiError(error)
  switch (apiError.status) {
    case null:
      return {
        title: 'Pas de connexion',
        description: 'Vérifiez votre connexion internet puis réessayez.',
      }
    case 404:
      return {
        title: 'QR code non reconnu',
        description:
          'Ce QR code n’est plus valide. Demandez de l’aide à un membre du personnel.',
      }
    case 403:
      return {
        title: 'Restaurant indisponible',
        description: 'Ce restaurant ne prend pas de commandes pour le moment.',
      }
    default:
      return {
        title: 'Une erreur est survenue',
        description: apiError.message,
      }
  }
}
