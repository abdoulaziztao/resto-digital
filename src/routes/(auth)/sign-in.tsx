import { z } from 'zod'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { HOME_PATH } from '@/config/routes'
import { hasSession } from '@/features/auth/session'
import { SignIn } from '@/features/auth/sign-in'

const searchSchema = z.object({
  redirect: z.string().optional(),
  registered: z.boolean().optional(),
})

export const Route = createFileRoute('/(auth)/sign-in')({
  // Déjà connecté : inutile de revoir la page de connexion
  beforeLoad: () => {
    if (hasSession()) throw redirect({ to: HOME_PATH })
  },
  component: SignIn,
  validateSearch: searchSchema,
})
