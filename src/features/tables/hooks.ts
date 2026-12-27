import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useMe } from '@/features/auth/queries'
import {
  createTable,
  deleteTable,
  fetchTables,
  regenerateTableQr,
  setTableActive,
} from './api'
import { sortTables } from './mappers'

const tablesKey = ['tables'] as const

export function useTables() {
  const restaurantId = useMe().restaurant?.id
  return useQuery({
    queryKey: [...tablesKey, restaurantId],
    queryFn: () => fetchTables(restaurantId!),
    enabled: Boolean(restaurantId),
    select: sortTables,
  })
}

export function useTableMutations() {
  const queryClient = useQueryClient()
  const refresh = () => queryClient.invalidateQueries({ queryKey: tablesKey })

  return {
    /** Crée les tables une par une ; si l'une échoue, les précédentes restent créées et la liste est rechargée. */
    createMany: useMutation({
      mutationFn: async (numbers: string[]) => {
        for (const number of numbers) await createTable(number)
        return numbers.length
      },
      onSuccess: (count) =>
        toast.success(
          count === 1 ? 'Table ajoutée.' : `${count} tables ajoutées.`
        ),
      onSettled: refresh,
    }),
    setActive: useMutation({
      mutationFn: ({ id, active }: { id: string; active: boolean }) =>
        setTableActive(id, active),
      onSuccess: refresh,
    }),
    regenerateQr: useMutation({
      mutationFn: regenerateTableQr,
      onSuccess: () => {
        toast.success('Nouveau QR code créé. L’ancien ne fonctionne plus.')
        return refresh()
      },
    }),
    remove: useMutation({
      mutationFn: deleteTable,
      onSuccess: () => {
        toast.success('Table supprimée.')
        return refresh()
      },
    }),
  }
}
