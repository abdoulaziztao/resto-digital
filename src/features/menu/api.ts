import { apiClient } from '@/lib/api/client'
import { type CategoryRequest, type DishRequest } from './mappers'
import {
  categoriesSchema,
  categorySchema,
  dishSchema,
  dishesSchema,
  type Category,
  type Dish,
} from './schemas'

// --- Catégories ---

export async function fetchCategories(): Promise<Category[]> {
  const { data } = await apiClient.get('/categories')
  return categoriesSchema.parse(data)
}

export async function createCategory(body: CategoryRequest): Promise<Category> {
  const { data } = await apiClient.post('/categories', body)
  return categorySchema.parse(data)
}

export async function updateCategory(
  id: string,
  body: CategoryRequest
): Promise<Category> {
  const { data } = await apiClient.put(`/categories/${id}`, body)
  return categorySchema.parse(data)
}

export async function archiveCategory(id: string): Promise<void> {
  await apiClient.delete(`/categories/${id}`)
}

// --- Plats ---

/** Le backend ne liste les plats que par catégorie. */
export async function fetchDishes(categoryId: string): Promise<Dish[]> {
  const { data } = await apiClient.get('/dishes', { params: { categoryId } })
  return dishesSchema.parse(data)
}

export async function createDish(body: DishRequest): Promise<Dish> {
  const { data } = await apiClient.post('/dishes', body)
  return dishSchema.parse(data)
}

export async function updateDish(id: string, body: DishRequest): Promise<Dish> {
  const { data } = await apiClient.put(`/dishes/${id}`, body)
  return dishSchema.parse(data)
}

export async function setDishAvailable(
  id: string,
  available: boolean
): Promise<Dish> {
  const { data } = await apiClient.patch(`/dishes/${id}/available`, {
    available,
  })
  return dishSchema.parse(data)
}

export async function archiveDish(id: string): Promise<void> {
  await apiClient.delete(`/dishes/${id}`)
}
