import { describe, expect, it } from 'vitest'
import { dayLabel, isFuture, shiftDay, todayKey } from './history-date'

const NOW = new Date('2026-12-26T00:30:00Z')

describe('history-date', () => {
  it('donne le jour courant à Ouagadougou', () => {
    expect(todayKey(NOW)).toBe('2026-12-26')
  })

  it('passe au jour précédent et suivant, y compris en fin de mois', () => {
    expect(shiftDay('2026-12-26', -1)).toBe('2026-12-25')
    expect(shiftDay('2026-12-31', 1)).toBe('2027-01-01')
  })

  it('refuse les jours futurs mais pas aujourd’hui', () => {
    expect(isFuture('2026-12-27', NOW)).toBe(true)
    expect(isFuture('2026-12-26', NOW)).toBe(false)
  })

  it('nomme aujourd’hui, hier puis la date complète', () => {
    expect(dayLabel('2026-12-26', NOW)).toBe("Aujourd'hui")
    expect(dayLabel('2026-12-25', NOW)).toBe('Hier')
    expect(dayLabel('2026-12-20', NOW)).toBe('dimanche 20 décembre')
  })
})
