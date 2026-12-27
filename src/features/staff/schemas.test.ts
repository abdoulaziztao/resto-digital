import { describe, expect, it } from 'vitest'
import { addStaffFormSchema } from './schemas'

const valid = { name: 'Moussa', email: 'moussa@r.bf', password: 'motdepasse' }
const messages = (v: unknown) =>
  addStaffFormSchema.safeParse(v).error?.issues.map((i) => i.message) ?? []

describe('addStaffFormSchema', () => {
  it('accepte un employé valide', () => {
    expect(addStaffFormSchema.safeParse(valid).success).toBe(true)
  })
  it('exige nom, email valide et mot de passe de 8 caractères', () => {
    expect(messages({ ...valid, name: ' ' })).toContain(
      'Entre le nom de l’employé.'
    )
    expect(messages({ ...valid, email: 'abc' })).toContain(
      'Adresse email invalide.'
    )
    expect(messages({ ...valid, password: 'court' })).toContain(
      'Au moins 8 caractères.'
    )
  })
})
