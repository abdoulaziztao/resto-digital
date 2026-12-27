import { describe, expect, it } from 'vitest'
import {
  takeawayUrl,
  toRestaurantFormValues,
  toUpdateRestaurantRequest,
} from './mappers'

describe('toRestaurantFormValues', () => {
  it('remplace les valeurs absentes par des chaînes vides', () => {
    expect(
      toRestaurantFormValues({
        id: 'r1',
        name: 'Chez Awa',
        phone: null,
        city: 'Bobo',
      })
    ).toEqual({
      name: 'Chez Awa',
      phone: '',
      city: 'Bobo',
      district: '',
      address: '',
      description: '',
      logo: '',
      coverImage: '',
    })
  })
})

describe('toUpdateRestaurantRequest', () => {
  it('envoie tous les champs, les champs vidés à null (le backend remplace tout)', () => {
    expect(
      toUpdateRestaurantRequest({
        name: ' Chez Awa ',
        phone: '  ',
        city: ' Bobo ',
        district: '',
        address: '',
        description: '',
        logo: 'https://x/logo.png',
        coverImage: '',
      })
    ).toEqual({
      name: 'Chez Awa',
      phone: null,
      city: 'Bobo',
      district: null,
      address: null,
      description: null,
      logo: 'https://x/logo.png',
      coverImage: null,
    })
  })
})

describe('takeawayUrl', () => {
  it('construit l’adresse sans double barre', () => {
    expect(takeawayUrl('https://resto.bf/', 'abc')).toBe(
      'https://resto.bf/r/abc'
    )
  })
})
