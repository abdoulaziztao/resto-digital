import { type NavLink } from './types'
import { useNavGroups } from './use-nav-groups'

/** Éléments de navigation à plat (rail et barre du bas n'ont pas de groupes). */
export function useNavItems(): NavLink[] {
  return useNavGroups().flatMap((group) =>
    group.items.filter((item): item is NavLink => 'url' in item && !!item.url)
  )
}
