import { describe, expect, it } from 'vitest'
import {
  forgotPasswordFormSchema,
  registerFormSchema,
  resetPasswordFormSchema,
} from './schemas'

const valid = {
  restaurantName: 'Chez Awa',
  city: '',
  phone: '',
  ownerName: 'Awa Traoré',
  email: 'awa@resto.bf',
  password: 'motdepasse',
  confirmPassword: 'motdepasse',
}

const messages = (result: { error?: { issues: { message: string }[] } }) =>
  result.error?.issues.map((issue) => issue.message) ?? []

describe('registerFormSchema', () => {
  it('accepte une inscription minimale', () => {
    expect(registerFormSchema.safeParse(valid).success).toBe(true)
  })

  it('exige le nom du restaurant et le nom du propriétaire', () => {
    const result = registerFormSchema.safeParse({
      ...valid,
      restaurantName: '  ',
      ownerName: '',
    })
    expect(messages(result)).toEqual(
      expect.arrayContaining([
        'Entre le nom de ton restaurant.',
        'Entre ton nom.',
      ])
    )
  })

  it('applique les bornes du mot de passe du backend (8 à 72)', () => {
    expect(
      messages(
        registerFormSchema.safeParse({
          ...valid,
          password: 'court',
          confirmPassword: 'court',
        })
      )
    ).toContain('Au moins 8 caractères.')
    const long = 'a'.repeat(73)
    expect(
      messages(
        registerFormSchema.safeParse({
          ...valid,
          password: long,
          confirmPassword: long,
        })
      )
    ).toContain('72 caractères maximum.')
  })

  it('refuse deux mots de passe différents', () => {
    const result = registerFormSchema.safeParse({
      ...valid,
      confirmPassword: 'autre-chose',
    })
    expect(messages(result)).toContain(
      'Les mots de passe ne correspondent pas.'
    )
  })

  it('refuse un email invalide', () => {
    expect(
      messages(registerFormSchema.safeParse({ ...valid, email: 'abc' }))
    ).toContain('Adresse email invalide.')
  })
})

describe('forgotPasswordFormSchema', () => {
  it('exige un email valide', () => {
    expect(
      messages(forgotPasswordFormSchema.safeParse({ email: '' }))
    ).toContain('Entre ton adresse email.')
    expect(
      forgotPasswordFormSchema.safeParse({ email: 'a@b.bf' }).success
    ).toBe(true)
  })
})

describe('resetPasswordFormSchema', () => {
  it('vérifie la longueur et la confirmation', () => {
    expect(
      resetPasswordFormSchema.safeParse({
        password: 'motdepasse',
        confirmPassword: 'motdepasse',
      }).success
    ).toBe(true)
    expect(
      messages(
        resetPasswordFormSchema.safeParse({
          password: 'motdepasse',
          confirmPassword: 'x',
        })
      )
    ).toContain('Les mots de passe ne correspondent pas.')
  })
})
