import { z } from 'zod'

export const tableSchema = z.object({
  id: z.string(),
  number: z.string(),
  qrToken: z.string(),
  status: z.string(),
  restaurantId: z.string(),
  // Le backend ne l'envoie pas encore : l'interrupteur actif/inactif n'apparaît que s'il est présent.
  active: z.boolean().optional(),
})
export type RestaurantTable = z.infer<typeof tableSchema>
export const tablesSchema = z.array(tableSchema)

export const addTablesFormSchema = z.object({
  prefix: z.string().trim().max(30, '30 caractères maximum.'),
  start: z
    .string()
    .trim()
    .regex(/^\d+$/, 'Entre un nombre entier.')
    .refine((v) => Number(v) >= 1, 'Le numéro doit être au moins 1.'),
  count: z
    .string()
    .trim()
    .regex(/^\d+$/, 'Entre un nombre entier.')
    .refine(
      (v) => Number(v) >= 1 && Number(v) <= 50,
      'Entre 1 et 50 tables à la fois.'
    ),
})
export type AddTablesFormValues = z.infer<typeof addTablesFormSchema>
