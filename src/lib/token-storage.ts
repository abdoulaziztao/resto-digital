/**
 * Stockage du jeton d'accès (JWT) dans sessionStorage :
 * il disparaît à la fermeture de l'onglet.
 * Seul endroit du code qui sait OÙ le jeton est gardé.
 */
const TOKEN_KEY = 'resto-digital.access-token'

export const tokenStorage = {
  get(): string | null {
    try {
      return sessionStorage.getItem(TOKEN_KEY)
    } catch {
      return null // stockage indisponible (navigation privée stricte, etc.)
    }
  },
  set(token: string): void {
    try {
      sessionStorage.setItem(TOKEN_KEY, token)
    } catch {
      // l'app reste utilisable, mais la session ne survivra pas à un rechargement
    }
  },
  clear(): void {
    try {
      sessionStorage.removeItem(TOKEN_KEY)
    } catch {
      // rien à faire
    }
  },
}
