import { HOME_PATH } from '@/config/routes'
import { describe, expect, it } from 'vitest'
import { safeRedirect } from './utils'

describe('safeRedirect', () => {
  it('accepte un chemin interne', () => {
    expect(safeRedirect('/users?page=2')).toBe('/users?page=2')
  })

  it.each([
    undefined,
    '',
    'https://evil.com',
    '//evil.com',
    '/\\evil.com',
    'javascript:alert(1)',
  ])("renvoie l'accueil pour %s", (value) => {
    expect(safeRedirect(value)).toBe(HOME_PATH)
  })
})
