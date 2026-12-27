import { describe, expect, it } from 'vitest'
import { formatXof, timeAgo } from './format'

describe('formatXof', () => {
  it.each([
    [0, '0 FCFA'],
    [500, '500 FCFA'],
    [12500, '12 500 FCFA'],
    [1250000, '1 250 000 FCFA'],
  ])('%i -> %s', (amount, expected) => {
    expect(formatXof(amount)).toBe(expected)
  })
})

describe('timeAgo', () => {
  it('exprime le temps écoulé en français', () => {
    const now = new Date('2026-12-20T10:05:00Z')
    expect(timeAgo('2026-12-20T10:02:00Z', now)).toBe('il y a 3 minutes')
  })
})
