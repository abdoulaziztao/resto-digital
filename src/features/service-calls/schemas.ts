import { z } from 'zod'

export const serviceCallSchema = z.object({
  id: z.string(),
  type: z.enum(['CALL_WAITER', 'REQUEST_BILL']),
  tableNumber: z.string(),
  resolved: z.boolean(),
  createdAt: z.string(),
})
export type ServiceCall = z.infer<typeof serviceCallSchema>

export const serviceCallsSchema = z.array(serviceCallSchema)

export const CALL_LABELS: Record<ServiceCall['type'], string> = {
  CALL_WAITER: 'appelle un serveur',
  REQUEST_BILL: 'demande l\u2019addition',
}
