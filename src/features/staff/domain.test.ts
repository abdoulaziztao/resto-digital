import { describe, expect, it } from 'vitest'
import { canToggleActive, initials, sortMembers } from './domain'
import { type StaffMember } from './schemas'

const member = (over: Partial<StaffMember>): StaffMember => ({
  id: 'u',
  name: 'X',
  email: 'x@r.bf',
  role: 'STAFF',
  active: true,
  createdAt: '2026-12-01T10:00:00Z',
  ...over,
})

describe('canToggleActive', () => {
  it('autorise un employé, jamais soi-même ni un propriétaire', () => {
    expect(canToggleActive(member({ id: 'a' }), 'me')).toBe(true)
    expect(canToggleActive(member({ id: 'me' }), 'me')).toBe(false)
    expect(canToggleActive(member({ id: 'o', role: 'ADMIN' }), 'me')).toBe(
      false
    )
  })
})

describe('sortMembers', () => {
  it('place les propriétaires d’abord, puis les employés du plus ancien au plus récent', () => {
    const sorted = sortMembers([
      member({ id: 's2', createdAt: '2026-12-05T00:00:00Z' }),
      member({ id: 's1', createdAt: '2026-12-02T00:00:00Z' }),
      member({ id: 'o', role: 'ADMIN', createdAt: '2026-12-09T00:00:00Z' }),
    ])
    expect(sorted.map((m) => m.id)).toEqual(['o', 's1', 's2'])
  })
})

describe('initials', () => {
  it('prend deux initiales', () => {
    expect(initials('Awa Traoré')).toBe('AT')
    expect(initials('  moussa ')).toBe('M')
    expect(initials('')).toBe('?')
  })
})
