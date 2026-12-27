import { z } from 'zod'
import { orderStatusSchema } from '@/features/orders/schemas'

/** Réponses publiques du backend, utilisées par la page client (sans compte). */

export const tableLookupSchema = z.object({
  id: z.string(),
  number: z.string(),
  qrToken: z.string(),
  restaurantId: z.string(),
})
export type TableLookup = z.infer<typeof tableLookupSchema>

const menuDishSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullish(),
  price: z.number(),
  imageUrl: z.string().nullish(),
})
export type MenuDish = z.infer<typeof menuDishSchema>

const menuCategorySchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullish(),
  // le backend nomme ce champ "dish" (au singulier) mais il contient une liste
  dish: z.array(menuDishSchema),
})

export const menuSchema = z.object({
  restaurantId: z.string(),
  restaurantName: z.string(),
  categories: z.array(menuCategorySchema),
})
export type Menu = z.infer<typeof menuSchema>

export const placedOrderSchema = z.object({
  id: z.string(),
  orderNumber: z.number(),
  totalAmount: z.number(),
})

export const trackingSchema = z.object({
  status: orderStatusSchema,
  tableNumber: z.string().nullish(),
  orderType: z.enum(['DINE_IN', 'TAKE_AWAY']),
  lines: z.array(z.object({ dishName: z.string(), quantity: z.number() })),
  totalAmount: z.number(),
  orderNumber: z.number(),
  createdAt: z.string(),
})
export type Tracking = z.infer<typeof trackingSchema>

export type ServiceCallType = 'CALL_WAITER' | 'REQUEST_BILL'

/** D'où vient le client : scan du QR d'une table, ou lien « à emporter » du restaurant. */
export type OrderContext =
  | {
      mode: 'table'
      restaurantId: string
      qrToken: string
      tableNumber: string
    }
  | { mode: 'takeaway'; restaurantId: string }
