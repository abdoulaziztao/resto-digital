import { beforeEach, describe, expect, it } from 'vitest'
import { loadCart, saveCart } from './cart-storage'

const line = { dishId: 'd1', name: 'Riz', price: 1500, quantity: 2, note: '' }

describe('cart-storage', () => {
  beforeEach(() => localStorage.clear())

  it('sauvegarde et relit le panier du restaurant', () => {
    saveCart('r1', [line])
    expect(loadCart('r1')).toEqual([line])
    expect(loadCart('r2')).toEqual([])
  })

  it('ignore un contenu corrompu', () => {
    localStorage.setItem('resto-digital.cart.r1', '{pas du json')
    expect(loadCart('r1')).toEqual([])
    localStorage.setItem(
      'resto-digital.cart.r1',
      JSON.stringify([{ dishId: 1 }])
    )
    expect(loadCart('r1')).toEqual([])
  })

  it('supprime la clé quand le panier est vide', () => {
    saveCart('r1', [line])
    saveCart('r1', [])
    expect(localStorage.getItem('resto-digital.cart.r1')).toBeNull()
  })
})
