import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useMe } from '@/features/auth/queries'
import { createStaff, fetchStaff, setStaffActive } from './api'
import { sortMembers } from './domain'

const staffKey = ['staff'] as const

export function useStaff() {
  const restaurantId = useMe().restaurant?.id
  return useQuery({
    queryKey: [...staffKey, restaurantId],
    queryFn: fetchStaff,
    select: sortMembers,
  })
}

export function useStaffMutations() {
  const queryClient = useQueryClient()
  const refresh = () => queryClient.invalidateQueries({ queryKey: staffKey })

  return {
    create: useMutation({
      mutationFn: createStaff,
      onSuccess: () => {
        toast.success('Employé ajouté. Il peut se connecter avec son email.')
        return refresh()
      },
    }),
    setActive: useMutation({
      mutationFn: ({ id, active }: { id: string; active: boolean }) =>
        setStaffActive(id, active),
      onSuccess: (_data, { active }) => {
        toast.success(active ? 'Accès réactivé.' : 'Accès désactivé.')
        return refresh()
      },
    }),
  }
}
