import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { uploadImage } from '@/lib/api/upload-image'
import {
  archiveCategory,
  archiveDish,
  createCategory,
  createDish,
  fetchCategories,
  fetchDishes,
  setDishAvailable,
  updateCategory,
  updateDish,
} from './api'
import { sortByDisplayOrder } from './mappers'

const categoriesKey = ['menu', 'categories'] as const
const dishesKey = (categoryId: string) =>
  ['menu', 'dishes', categoryId] as const

export function useCategories() {
  return useQuery({
    queryKey: categoriesKey,
    queryFn: fetchCategories,
    select: sortByDisplayOrder,
  })
}

export function useDishes(categoryId: string | undefined) {
  return useQuery({
    queryKey: dishesKey(categoryId ?? ''),
    queryFn: () => fetchDishes(categoryId!),
    enabled: Boolean(categoryId),
    select: sortByDisplayOrder,
  })
}

/**
 * Les mutations rechargent la liste concernée : le menu change rarement,
 * la simplicité et l'exactitude comptent plus que gagner quelques millisecondes.
 */
export function useCategoryMutations() {
  const queryClient = useQueryClient()
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: categoriesKey })

  return {
    create: useMutation({
      mutationFn: createCategory,
      onSuccess: () => {
        toast.success('Catégorie créée.')
        return refresh()
      },
    }),
    update: useMutation({
      mutationFn: ({
        id,
        body,
      }: {
        id: string
        body: Parameters<typeof updateCategory>[1]
      }) => updateCategory(id, body),
      onSuccess: () => {
        toast.success('Catégorie modifiée.')
        return refresh()
      },
    }),
    archive: useMutation({
      mutationFn: archiveCategory,
      onSuccess: () => {
        toast.success('Catégorie supprimée.')
        return refresh()
      },
    }),
  }
}

export function useDishMutations(categoryId: string | undefined) {
  const queryClient = useQueryClient()
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: dishesKey(categoryId ?? '') })

  return {
    create: useMutation({
      mutationFn: createDish,
      onSuccess: () => {
        toast.success('Plat ajouté.')
        return refresh()
      },
    }),
    update: useMutation({
      mutationFn: ({
        id,
        body,
      }: {
        id: string
        body: Parameters<typeof updateDish>[1]
      }) => updateDish(id, body),
      onSuccess: () => {
        toast.success('Plat modifié.')
        return refresh()
      },
    }),
    setAvailable: useMutation({
      mutationFn: ({ id, available }: { id: string; available: boolean }) =>
        setDishAvailable(id, available),
      onSuccess: refresh,
    }),
    archive: useMutation({
      mutationFn: archiveDish,
      onSuccess: () => {
        toast.success('Plat supprimé.')
        return refresh()
      },
    }),
  }
}

export function useImageUpload() {
  return useMutation({ mutationFn: uploadImage })
}
