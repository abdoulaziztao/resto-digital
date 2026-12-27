import { useEffect, useState } from 'react'

/**
 * Renvoie l'identifiant de la section visible à l'écran (la plus proche du haut),
 * pour surligner la bonne catégorie pendant que le client fait défiler la carte.
 */
export function useActiveSection(ids: string[]): string | undefined {
  const [active, setActive] = useState<string | undefined>(ids[0])
  const key = ids.join('|')

  useEffect(() => {
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null)
    if (sections.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting)
        if (visible) setActive(visible.target.id)
      },
      // Bande d'observation : le tiers supérieur de l'écran, sous la barre des catégories
      { rootMargin: '-25% 0px -65% 0px' }
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return active
}
