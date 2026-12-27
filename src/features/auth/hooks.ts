import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { toApiError } from '@/lib/api/errors'
import { notifyError, notifyUnlessRateLimited } from '@/lib/api/notify-error'
import {
  forgotPassword,
  login,
  register,
  resendVerification,
  resetPassword,
  verifyEmail,
} from './api'
import { endSession, startSession } from './session'

/** Code renvoyé par le backend quand l'email n'a pas encore été confirmé. */
export const EMAIL_NOT_VERIFIED = 'EMAIL_NOT_VERIFIED'

export function useLogin() {
  return useMutation({
    mutationFn: login,
    onSuccess: (response) => {
      startSession(response.token)
      toast.success(`Bienvenue, ${response.name} !`)
    },
    // Un blocage (429) est affiché en permanence dans le formulaire, avec son compte à rebours ;
    // toute autre erreur passe par la notification habituelle.
    onError: (error) => {
      // Ces deux cas sont affichés dans le formulaire (compte à rebours / renvoi d'email)
      const { isRateLimited, code } = toApiError(error)
      if (!isRateLimited && code !== EMAIL_NOT_VERIFIED) notifyError(error)
    },
  })
}

export function useLogout() {
  const queryClient = useQueryClient()
  return () => endSession(queryClient)
}

export function useRegister() {
  return useMutation({ mutationFn: register, onError: notifyUnlessRateLimited })
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: forgotPassword,
    onError: notifyUnlessRateLimited,
  })
}

export function useResendVerification() {
  return useMutation({
    mutationFn: resendVerification,
    onSuccess: () =>
      toast.success('Email renvoyé. Vérifie ta boîte de réception.'),
    onError: notifyUnlessRateLimited,
  })
}

/** Le lien est à usage unique : l'erreur est affichée sur la page, pas en notification. */
export function useResetPassword() {
  return useMutation({ mutationFn: resetPassword })
}

/**
 * Valide le lien reçu par email dès l'ouverture de la page. Une requête (et non une mutation)
 * pour qu'un double rendu ne consomme pas deux fois le lien à usage unique.
 */
export function useVerifyEmail(token: string | undefined) {
  return useQuery({
    queryKey: ['auth', 'verify-email', token],
    // une requête ne peut pas renvoyer `undefined` : on renvoie true une fois le lien validé
    queryFn: async () => {
      await verifyEmail(token!)
      return true
    },
    enabled: Boolean(token),
    retry: false,
    staleTime: Infinity,
    gcTime: Infinity,
  })
}
