import { type QueryClient } from '@tanstack/react-query'
import { tokenStorage } from '@/lib/token-storage'

/**
 * Cycle de vie de la session. Le jeton est la seule source de vérité :
 * "connecté" signifie "un jeton est présent". L'utilisateur lui-même
 * est chargé via /api/me (voir queries.ts).
 */

export function hasSession(): boolean {
  return tokenStorage.get() !== null
}

export function startSession(token: string): void {
  tokenStorage.set(token)
}

/** Efface le jeton ET le cache : aucune donnée de l'ancien compte ne doit rester. */
export function endSession(queryClient: QueryClient): void {
  tokenStorage.clear()
  queryClient.clear()
}
