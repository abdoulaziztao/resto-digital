import { useEffect, useRef } from 'react'

/**
 * Détecte les éléments apparus depuis le dernier rendu, quelle que soit l'origine
 * (temps réel, rechargement de secours, retour sur l'onglet).
 * Le premier chargement sert de point de départ : il ne déclenche aucune alerte.
 */
export function useNewItems<T extends { id: string }>(
  items: T[] | undefined,
  onNew: (fresh: T[]) => void
) {
  const known = useRef<Set<string> | null>(null)
  const callback = useRef(onNew)

  useEffect(() => {
    callback.current = onNew
  })

  useEffect(() => {
    if (!items) return
    const previous = known.current
    known.current = new Set([...(previous ?? []), ...items.map((i) => i.id)])
    if (!previous) return
    const fresh = items.filter((item) => !previous.has(item.id))
    if (fresh.length > 0) callback.current(fresh)
  }, [items])
}
