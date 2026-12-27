import { type LinkProps } from '@tanstack/react-router'
import { type Role } from '@/features/auth/schemas'

type BaseNavItem = {
  title: string
  badge?: string
  icon?: React.ElementType
  /** Rôles autorisés à voir cet élément ; absent = tous les rôles connectés. */
  roles?: Role[]
}

type NavLink = BaseNavItem & {
  url: LinkProps['to'] | (string & {})
  items?: never
}

type NavCollapsible = BaseNavItem & {
  items: (BaseNavItem & { url: LinkProps['to'] | (string & {}) })[]
  url?: never
}

type NavItem = NavCollapsible | NavLink

type NavGroup = {
  title: string
  items: NavItem[]
}

type SidebarData = {
  navGroups: NavGroup[]
}

export type { SidebarData, NavGroup, NavLink }
