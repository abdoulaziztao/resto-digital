import { describe, expect, it } from 'vitest'
import { describeTrend, formatDuration, share, visibleHours } from './domain'

describe('describeTrend', () => {
  it('marque la hausse, la baisse et la stabilité', () => {
    expect(describeTrend(12.4)).toEqual({ label: '+12,4 %', tone: 'up' })
    expect(describeTrend(-8)).toEqual({ label: '−8 %', tone: 'down' })
    expect(describeTrend(0)).toEqual({ label: '0 %', tone: 'flat' })
  })

  it('ne dit rien quand il n’y a rien à comparer', () => {
    expect(describeTrend(null)).toEqual({ label: '', tone: 'none' })
  })
})

describe('visibleHours', () => {
  it('garde 8 h – 21 h quand tout y est', () => {
    const byHour = Array(24).fill(0)
    byHour[12] = 5
    const hours = visibleHours(byHour)
    expect(hours[0]).toBe(8)
    expect(hours[hours.length - 1]).toBe(21)
  })

  it('élargit pour les commandes tardives ou matinales', () => {
    const byHour = Array(24).fill(0)
    byHour[6] = 1
    byHour[23] = 2
    const hours = visibleHours(byHour)
    expect(hours[0]).toBe(6)
    expect(hours[hours.length - 1]).toBe(23)
  })
})

describe('formatDuration', () => {
  it('formate les minutes et les heures', () => {
    expect(formatDuration(12.4)).toBe('12 min')
    expect(formatDuration(75)).toBe('1 h 15')
    expect(formatDuration(120)).toBe('2 h')
    expect(formatDuration(null)).toBe('—')
  })
})

describe('share', () => {
  it('calcule un pourcentage sans diviser par zéro', () => {
    expect(share(1, 4)).toBe(25)
    expect(share(0, 0)).toBe(0)
  })
})
