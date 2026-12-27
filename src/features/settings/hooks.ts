import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { meQueryOptions } from '@/features/auth/queries'
import { startSession } from '@/features/auth/session'
import { changePassword, updateRestaurant } from './api'

export function useUpdateRestaurant() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateRestaurant,
    onSuccess: async () => {
      // le nom du restaurant s'affiche dans le menu : on recharge le profil
      await queryClient.invalidateQueries({ queryKey: meQueryOptions.queryKey })
      toast.success('Informations enregistrées.')
    },
  })
}

/** Erreur (mot de passe actuel faux…) affichée dans le formulaire, pas en notification. */
export function useChangePassword() {
  return useMutation({
    mutationFn: changePassword,
    onSuccess: (token) => {
      // l'ancien jeton n'est plus valable : on garde le nouveau pour rester connecté
      startSession(token)
      toast.success('Mot de passe modifié.')
    },
  })
}
