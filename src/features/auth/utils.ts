import { HOME_PATH } from '@/config/routes'

/**
 * Le paramètre ?redirect= vient de l'URL, donc d'un tiers potentiel.
 * On n'accepte qu'un chemin interne, jamais une adresse externe
 * (protection contre les redirections ouvertes / phishing).
 */
export function safeRedirect(path: string | undefined): string {
  if (!path) return HOME_PATH
  const isInternalPath =
    path.startsWith('/') && !path.startsWith('//') && !path.startsWith('/\\')
  return isInternalPath ? path : HOME_PATH
}
