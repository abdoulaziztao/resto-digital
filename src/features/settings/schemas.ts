import { z } from 'zod'

const PASSWORD_MIN = 8 // mêmes bornes que le backend
const PASSWORD_MAX = 72

const text = (max: number) =>
  z.string().trim().max(max, `${max} caractères maximum.`)

export const restaurantFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Entre le nom du restaurant.')
    .max(255, '255 caractères maximum.'),
  phone: text(255),
  city: text(255),
  district: text(255),
  address: text(255),
  description: text(1000),
  logo: z.string(),
  coverImage: z.string(),
})
export type RestaurantFormValues = z.infer<typeof restaurantFormSchema>

export const passwordFormSchema = z
  .object({
    currentPassword: z.string().min(1, 'Entre ton mot de passe actuel.'),
    newPassword: z
      .string()
      .min(1, 'Choisis un nouveau mot de passe.')
      .min(PASSWORD_MIN, `Au moins ${PASSWORD_MIN} caractères.`)
      .max(PASSWORD_MAX, `${PASSWORD_MAX} caractères maximum.`),
    confirmPassword: z.string().min(1, 'Confirme le nouveau mot de passe.'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Les mots de passe ne correspondent pas.',
    path: ['confirmPassword'],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: 'Choisis un mot de passe différent de l’actuel.',
    path: ['newPassword'],
  })
export type PasswordFormValues = z.infer<typeof passwordFormSchema>

export const passwordChangedSchema = z.object({ token: z.string().min(1) })
