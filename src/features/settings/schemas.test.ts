import { describe, expect, it } from 'vitest'
import { passwordFormSchema, restaurantFormSchema } from './schemas'

const messages = (r: { error?: { issues: { message: string }[] } }) =>
  r.error?.issues.map((i) => i.message) ?? []

const restaurant = {
  name: 'Chez Awa',
  phone: '',
  city: '',
  district: '',
  address: '',
  description: '',
  logo: '',
  coverImage: '',
}

describe('restaurantFormSchema', () => {
  it('exige un nom', () => {
    expect(restaurantFormSchema.safeParse(restaurant).success).toBe(true)
    expect(
      messages(restaurantFormSchema.safeParse({ ...restaurant, name: ' ' }))
    ).toContain('Entre le nom du restaurant.')
  })
  it('limite la longueur des champs', () => {
    expect(
      messages(
        restaurantFormSchema.safeParse({ ...restaurant, city: 'a'.repeat(256) })
      )
    ).toContain('255 caractères maximum.')
  })
})

describe('passwordFormSchema', () => {
  const valid = {
    currentPassword: 'ancien-mdp',
    newPassword: 'nouveau-mdp',
    confirmPassword: 'nouveau-mdp',
  }
  it('accepte un changement valide', () => {
    expect(passwordFormSchema.safeParse(valid).success).toBe(true)
  })
  it('refuse un mot de passe trop court, différent de la confirmation ou identique à l’actuel', () => {
    expect(
      messages(
        passwordFormSchema.safeParse({
          ...valid,
          newPassword: 'court',
          confirmPassword: 'court',
        })
      )
    ).toContain('Au moins 8 caractères.')
    expect(
      messages(
        passwordFormSchema.safeParse({ ...valid, confirmPassword: 'autre' })
      )
    ).toContain('Les mots de passe ne correspondent pas.')
    expect(
      messages(
        passwordFormSchema.safeParse({
          ...valid,
          newPassword: 'ancien-mdp',
          confirmPassword: 'ancien-mdp',
        })
      )
    ).toContain('Choisis un mot de passe différent de l’actuel.')
  })
})
