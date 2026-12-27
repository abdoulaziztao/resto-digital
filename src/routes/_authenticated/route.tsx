import { createFileRoute, redirect } from '@tanstack/react-router'
import { toApiError } from '@/lib/api/errors'
import { AuthenticatedLayout } from '@/components/layout/authenticated-layout'
import { meQueryOptions } from '@/features/auth/queries'
import { hasSession } from '@/features/auth/session'

export const Route = createFileRoute('/_authenticated')({
  // Garde de toutes les pages protégées : pas de session => page de connexion.
  beforeLoad: async ({ context, location }) => {
    // On retient la page demandée pour y revenir après connexion, sauf l'accueil « / »
    // (qui mène de toute façon aux commandes) : l'adresse reste alors propre.
    const toSignIn = () =>
      redirect({
        to: '/sign-in',
        search: location.pathname === '/' ? {} : { redirect: location.href },
      })

    if (!hasSession()) throw toSignIn()

    try {
      // Charge l'utilisateur une fois pour toutes les pages (mis en cache)
      await context.queryClient.ensureQueryData(meQueryOptions)
    } catch (error) {
      if (toApiError(error).isUnauthorized) throw toSignIn()
      throw error
    }
  },
  component: AuthenticatedLayout,
})
