import { afterEach, describe, expect, it } from 'vitest'
import { tokenStorage } from './token-storage'

describe('tokenStorage', () => {
  afterEach(() => tokenStorage.clear())

  it('enregistre, relit et efface le jeton', () => {
    expect(tokenStorage.get()).toBeNull()
    tokenStorage.set('abc')
    expect(tokenStorage.get()).toBe('abc')
    tokenStorage.clear()
    expect(tokenStorage.get()).toBeNull()
  })
})
