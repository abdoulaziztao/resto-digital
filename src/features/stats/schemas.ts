import { z } from 'zod'

export const statsPeriodSchema = z.enum(['day', 'week', 'month'])
export type StatsPeriod = z.infer<typeof statsPeriodSchema>

const totalsSchema = z.object({
  revenue: z.number(),
  orders: z.number(),
  cancelled: z.number(),
  averageBasket: z.number(),
})

/** Évolution en % ; null quand la période précédente n'avait aucune vente. */
const trendSchema = z.object({
  revenue: z.number().nullable(),
  orders: z.number().nullable(),
  averageBasket: z.number().nullable(),
})

const dishStatSchema = z.object({
  dishId: z.string(),
  name: z.string(),
  category: z.string(),
  quantity: z.number(),
  revenue: z.number(),
})

const orderTypeStatSchema = z.object({
  orders: z.number(),
  revenue: z.number(),
})

export const statsSchema = z.object({
  period: z.string(),
  from: z.string(),
  to: z.string(),
  totals: totalsSchema,
  previous: totalsSchema,
  trend: trendSchema,
  toCollect: z.object({ orders: z.number(), amount: z.number() }),
  dishes: z.array(dishStatSchema),
  categories: z.array(
    z.object({ name: z.string(), quantity: z.number(), revenue: z.number() })
  ),
  neverSold: z.array(z.object({ dishId: z.string(), name: z.string() })),
  ordersByHour: z.array(z.number()).length(24),
  ordersByWeekday: z.array(z.number()).length(7),
  orderTypes: z.object({
    dineIn: orderTypeStatSchema,
    takeAway: orderTypeStatSchema,
  }),
  topTables: z.array(
    z.object({ table: z.string(), orders: z.number(), revenue: z.number() })
  ),
  service: z.object({
    averagePrepMinutes: z.number().nullable(),
    waiterCalls: z.number(),
    billRequests: z.number(),
  }),
})
export type Stats = z.infer<typeof statsSchema>
export type DishStat = Stats['dishes'][number]
