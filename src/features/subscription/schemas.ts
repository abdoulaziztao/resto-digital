import { z } from 'zod'

export const planSchema = z.object({
  code: z.string(),
  name: z.string(),
  durationMonths: z.number(),
  priceXof: z.number(),
})
export type Plan = z.infer<typeof planSchema>
export const plansSchema = z.array(planSchema)
