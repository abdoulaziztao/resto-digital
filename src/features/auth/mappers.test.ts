import { describe, expect, it } from 'vitest'
import { toRegisterRequest } from './mappers'

const base = {
  restaurantName: ' Chez Awa ',
  city: '  ',
  phone: '',
  ownerName: ' Awa ',
  email: ' awa@resto.bf ',
  password: ' secret12 ',
  confirmPassword: ' secret12 ',
}

describe('toRegisterRequest', () => {
  it('nettoie les textes et n’envoie pas les champs facultatifs vides', () => {
    expect(toRegisterRequest(base)).toEqual({
      restaurantName: 'Chez Awa',
      ownerName: 'Awa',
      email: 'awa@resto.bf',
      password: ' secret12 ', // le mot de passe n'est jamais modifié
    })
  })

  it('envoie ville et téléphone quand ils sont renseignés', () => {
    expect(
      toRegisterRequest({ ...base, city: ' Bobo ', phone: '+226 70 00 00 00' })
    ).toMatchObject({
      city: 'Bobo',
      phone: '+226 70 00 00 00',
    })
  })
})
