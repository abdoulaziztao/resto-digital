import { z } from 'zod'

/**
 * Schémas zod de la feature auth.
 * - formulaire : validation côté client avec messages en français
 * - réponses : validation de ce que renvoie le backend (frontière de confiance)
 * Les types TypeScript sont déduits des schémas (z.infer) : une seule source de vérité.
 */

const roleSchema = z.enum(['SUPER_ADMIN', 'ADMIN', 'STAFF'])
export type Role = z.infer<typeof roleSchema>

// --- Formulaire de connexion ---

export const loginFormSchema = z.object({
  email: z.email({
    error: (issue) =>
      issue.input === ''
        ? 'Entre ton adresse email.'
        : 'Adresse email invalide.',
  }),
  password: z.string().min(1, 'Entre ton mot de passe.'),
})
export type LoginCredentials = z.infer<typeof loginFormSchema>

// --- Réponses du backend ---

export const loginResponseSchema = z.object({
  token: z.string().min(1),
  role: roleSchema,
  restaurantId: z.string().nullable(),
  name: z.string(),
})
export type LoginResponse = z.infer<typeof loginResponseSchema>

const accessStateSchema = z.enum(['TRIAL', 'ACTIVE', 'GRACE', 'EXPIRED'])

const restaurantSchema = z.object({
  id: z.string(),
  name: z.string(),
  phone: z.string().nullish(),
  city: z.string().nullish(),
  address: z.string().nullish(),
  district: z.string().nullish(),
  description: z.string().nullish(),
  logo: z.string().nullish(),
  coverImage: z.string().nullish(),
})

export const subscriptionSchema = z.object({
  billingEnabled: z.boolean(),
  state: accessStateSchema,
  planCode: z.string().nullish(),
  endsAt: z.string().nullish(),
  graceEndsAt: z.string().nullish(),
  daysLeft: z.number().nullish(),
})

export type Subscription = z.infer<typeof subscriptionSchema>

export const meSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: roleSchema,
  restaurant: restaurantSchema.nullish(),
  subscription: subscriptionSchema.nullish(),
})
export type Me = z.infer<typeof meSchema>

// --- Inscription, mot de passe, vérification d'email ---

const PASSWORD_MIN = 8 // mêmes bornes que le backend
const PASSWORD_MAX = 72

const emailField = z.email({
  error: (issue) =>
    issue.input === '' ? 'Entre ton adresse email.' : 'Adresse email invalide.',
})

const newPasswordField = z
  .string()
  .min(1, 'Choisis un mot de passe.')
  .min(PASSWORD_MIN, `Au moins ${PASSWORD_MIN} caractères.`)
  .max(PASSWORD_MAX, `${PASSWORD_MAX} caractères maximum.`)

const requiredText = (message: string, max = 100) =>
  z.string().trim().min(1, message).max(max, `${max} caractères maximum.`)

const optionalText = (max = 100) =>
  z.string().trim().max(max, `${max} caractères maximum.`)

const confirmationMessage = 'Les mots de passe ne correspondent pas.'

export const registerFormSchema = z
  .object({
    restaurantName: requiredText('Entre le nom de ton restaurant.'),
    city: optionalText(),
    phone: optionalText(),
    ownerName: requiredText('Entre ton nom.'),
    email: emailField,
    password: newPasswordField,
    confirmPassword: z.string().min(1, 'Confirme ton mot de passe.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: confirmationMessage,
    path: ['confirmPassword'],
  })
export type RegisterFormValues = z.infer<typeof registerFormSchema>

export const registerResponseSchema = z.object({
  email: z.string(),
  trialEndsAt: z.string().nullish(),
  verificationRequired: z.boolean(),
})
export type RegisterResponse = z.infer<typeof registerResponseSchema>

export const forgotPasswordFormSchema = z.object({ email: emailField })
export type ForgotPasswordValues = z.infer<typeof forgotPasswordFormSchema>

export const resetPasswordFormSchema = z
  .object({
    password: newPasswordField,
    confirmPassword: z.string().min(1, 'Confirme ton mot de passe.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: confirmationMessage,
    path: ['confirmPassword'],
  })
export type ResetPasswordValues = z.infer<typeof resetPasswordFormSchema>

/** Lien reçu par email : /reset-password?token=… et /verify-email?token=… */
export const tokenSearchSchema = z.object({ token: z.string().optional() })
