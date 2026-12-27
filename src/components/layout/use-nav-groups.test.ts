import { describe, expect, it } from 'vitest'
import { type NavGroup } from './types'
import { filterNavGroups } from './use-nav-groups'

const groups: NavGroup[] = [
  {
    title: 'Restaurant',
    items: [
      { title: 'Commandes', url: '/orders' },
      { title: 'Menu', url: '/menu', roles: ['ADMIN'] },
    ],
  },
  {
    title: 'Administration',
    items: [{ title: 'Équipe', url: '/staff', roles: ['ADMIN'] }],
  },
]

describe('filterNavGroups', () => {
  it("montre tout à l'ADMIN", () => {
    const titles = filterNavGroups(groups, 'ADMIN').flatMap((g) =>
      g.items.map((i) => i.title)
    )
    expect(titles).toEqual(['Commandes', 'Menu', 'Équipe'])
  })

  it("cache à un employé les pages réservées à l'ADMIN, et les groupes devenus vides", () => {
    const result = filterNavGroups(groups, 'STAFF')
    expect(result.map((g) => g.title)).toEqual(['Restaurant'])
    expect(result[0].items.map((i) => i.title)).toEqual(['Commandes'])
  })
})
