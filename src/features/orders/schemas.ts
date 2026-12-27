import { z } from 'zod'

export const orderStatusSchema = z.enum([
  'PENDING',
  'PREPARING',
  'READY',
  'SERVED',
  'CANCELLED',
])
export type OrderStatus = z.infer<typeof orderStatusSchema>

const orderTypeSchema = z.enum(['DINE_IN', 'TAKE_AWAY'])

const orderLineSchema = z.object({
  id: z.string(),
  dishName: z.string(),
  quantity: z.number(),
  unitPrice: z.number(),
  note: z.string().nullish(),
  guestName: z.string().nullish(),
})

export const orderSchema = z.object({
  id: z.string(),
  orderType: orderTypeSchema,
  orderStatus: orderStatusSchema,
  tableNumber: z.string().nullish(),
  customerName: z.string().nullish(),
  totalAmount: z.number(),
  paid: z.boolean(),
  createdAt: z.string(),
  orderNumber: z.number(),
  lines: z.array(orderLineSchema),
})
export type Order = z.infer<typeof orderSchema>

export const ordersSchema = z.array(orderSchema)
