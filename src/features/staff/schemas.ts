import { z } from 'zod'

const memberSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: z.enum(['SUPER_ADMIN', 'ADMIN', 'STAFF']),
  active: z.boolean(),
  createdAt: z.string(),
})
export type StaffMember = z.infer<typeof memberSchema>
export const staffListSchema = z.array(memberSchema)

const PASSWORD_MIN = 8 // mêmes bornes que le backend
const PASSWORD_MAX = 72

export const addStaffFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Entre le nom de l’employé.')
    .max(100, '100 caractères maximum.'),
  email: z.email({
    error: (issue) =>
      issue.input === ''
        ? 'Entre son adresse email.'
        : 'Adresse email invalide.',
  }),
  password: z
    .string()
    .min(1, 'Choisis un mot de passe.')
    .min(PASSWORD_MIN, `Au moins ${PASSWORD_MIN} caractères.`)
    .max(PASSWORD_MAX, `${PASSWORD_MAX} caractères maximum.`),
})
export type AddStaffFormValues = z.infer<typeof addStaffFormSchema>
