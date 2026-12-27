import { useMemo } from 'react'
import { useMe } from '@/features/auth/queries'
import { type Role } from '@/features/auth/schemas'
import { sidebarData } from './data/sidebar-data'
import { type NavGroup } from './types'

/** Ne garde que les éléments de navigation autorisés pour ce rôle (et les groupes non vides). */
export function filterNavGroups(groups: NavGroup[], role: Role): NavGroup[] {
  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) => !item.roles || item.roles.includes(role)
      ),
    }))
    .filter((group) => group.items.length > 0)
}

export function useNavGroups(): NavGroup[] {
  const { role } = useMe()
  return useMemo(() => filterNavGroups(sidebarData.navGroups, role), [role])
}
