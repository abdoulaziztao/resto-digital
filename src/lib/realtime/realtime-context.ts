import { createContext, useContext } from 'react'

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected'
export type Handler = (rawBody: string) => void

interface RealtimeContextValue {
  status: ConnectionStatus
  /** S'abonne à un canal ; renvoie la fonction de désabonnement. */
  subscribe: (destination: string, handler: Handler) => () => void
}

export const RealtimeContext = createContext<RealtimeContextValue | null>(null)

export function useRealtime(): RealtimeContextValue {
  const context = useContext(RealtimeContext)
  if (!context)
    throw new Error('useRealtime doit être utilisé sous <RealtimeProvider>')
  return context
}
