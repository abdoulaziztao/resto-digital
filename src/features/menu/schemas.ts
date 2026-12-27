import { z } from 'zod'

// --- Réponses du backend ---

export const categorySchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullish(),
  displayOrder: z.number(),
  restaurantId: z.string(),
})
export type Category = z.infer<typeof categorySchema>
export const categoriesSchema = z.array(categorySchema)

export const dishSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullish(),
  price: z.number(),
  available: z.boolean(),
  displayOrder: z.number(),
  stockQty: z.number().nullish(),
  imageUrl: z.string().nullish(),
  categoryId: z.string(),
})
export type Dish = z.infer<typeof dishSchema>
export const dishesSchema = z.array(dishSchema)

// --- Formulaires ---
// Les champs numériques restent du texte dans le formulaire (saisie libre),
// puis sont convertis par mappers.ts au moment d'envoyer.

export const categoryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Donne un nom à la catégorie.')
    .max(60, '60 caractères maximum.'),
  description: z.string().trim().max(200, '200 caractères maximum.'),
})
export type CategoryFormValues = z.infer<typeof categoryFormSchema>

export const dishFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Donne un nom au plat.')
    .max(100, '100 caractères maximum.'),
  description: z.string().trim().max(300, '300 caractères maximum.'),
  price: z
    .string()
    .trim()
    .regex(/^\d+$/, 'Entre un prix en FCFA, sans virgule ni espace.')
    .refine((value) => Number(value) > 0, 'Le prix doit être supérieur à 0.'),
  stockQty: z
    .string()
    .trim()
    .regex(/^\d*$/, 'Entre un nombre entier, ou laisse vide.'),
  imageUrl: z.string(),
  available: z.boolean(),
})
export type DishFormValues = z.infer<typeof dishFormSchema>
