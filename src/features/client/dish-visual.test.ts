import { describe, expect, it } from 'vitest'
import { dishVisual } from './dish-visual'

describe('dishVisual', () => {
  it('donne toujours le même visuel au même plat', () => {
    expect(dishVisual('Riz gras')).toBe(dishVisual('Riz gras'))
  })

  it('varie selon le nom pour que le menu ne soit pas monotone', () => {
    const names = [
      'Riz gras',
      'Tô sauce gombo',
      'Bissap',
      'Poulet braisé',
      'Salade',
    ]
    const distinct = new Set(names.map((name) => dishVisual(name).className))
    expect(distinct.size).toBeGreaterThan(2)
  })
})
