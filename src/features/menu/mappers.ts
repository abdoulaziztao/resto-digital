import {
  type Category,
  type CategoryFormValues,
  type Dish,
  type DishFormValues,
} from './schemas'

/** Corps de requête attendus par le backend (CategoryRequest / DishRequest). */
export interface CategoryRequest {
  name: string
  description: string | null
  displayOrder: number
}

export interface DishRequest {
  name: string
  description: string | null
  price: number
  available: boolean
  displayOrder: number
  stockQty: number | null
  imageUrl: string | null
  categoryId: string
}

const emptyToNull = (value: string) =>
  value.trim() === '' ? null : value.trim()

export function toCategoryRequest(
  values: CategoryFormValues,
  displayOrder: number
): CategoryRequest {
  return {
    name: values.name,
    description: emptyToNull(values.description),
    displayOrder,
  }
}

export function toDishRequest(
  values: DishFormValues,
  categoryId: string,
  displayOrder: number
): DishRequest {
  return {
    name: values.name,
    description: emptyToNull(values.description),
    price: Number(values.price),
    available: values.available,
    displayOrder,
    stockQty: values.stockQty.trim() === '' ? null : Number(values.stockQty),
    imageUrl: emptyToNull(values.imageUrl),
    categoryId,
  }
}

export function categoryToFormValues(category?: Category): CategoryFormValues {
  return {
    name: category?.name ?? '',
    description: category?.description ?? '',
  }
}

export function dishToFormValues(dish?: Dish): DishFormValues {
  return {
    name: dish?.name ?? '',
    description: dish?.description ?? '',
    price: dish ? String(dish.price) : '',
    stockQty: dish?.stockQty != null ? String(dish.stockQty) : '',
    imageUrl: dish?.imageUrl ?? '',
    available: dish?.available ?? true,
  }
}

/** Trie par ordre d'affichage, puis par nom pour un résultat stable. */
export function sortByDisplayOrder<
  T extends { displayOrder: number; name: string },
>(items: T[]): T[] {
  return [...items].sort(
    (a, b) =>
      a.displayOrder - b.displayOrder || a.name.localeCompare(b.name, 'fr')
  )
}

/** Ordre à donner à un nouvel élément : à la fin de la liste. */
export function nextDisplayOrder(items: { displayOrder: number }[]): number {
  return items.reduce((max, item) => Math.max(max, item.displayOrder), 0) + 1
}
