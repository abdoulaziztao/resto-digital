import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { env } from '@/config/env'
import { Client } from '@stomp/stompjs'
import { tokenStorage } from '@/lib/token-storage'
import {
  RealtimeContext,
  type ConnectionStatus,
  type Handler,
} from './realtime-context'

const RECONNECT_DELAY_MS = 4000

/**
 * Une seule connexion WebSocket (STOMP) pour toute l'application connectée.
 * - Réabonne automatiquement tous les canaux après une reconnexion.
 * - Après une coupure, recharge les données actives : les messages envoyés
 *   pendant la coupure sont perdus, le rechargement comble ce trou.
 */
export function RealtimeProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<ConnectionStatus>('connecting')

  const clientRef = useRef<Client | null>(null)
  const registry = useRef(
    new Map<
      number,
      { destination: string; handler: Handler; unsubscribe?: () => void }
    >()
  )
  const nextId = useRef(0)

  useEffect(() => {
    let hasConnectedBefore = false
    const client = new Client({
      brokerURL: env.wsUrl,
      reconnectDelay: RECONNECT_DELAY_MS,
      // Relit le jeton à chaque tentative (il peut avoir changé)
      beforeConnect: () => {
        client.connectHeaders = {
          Authorization: `Bearer ${tokenStorage.get() ?? ''}`,
        }
        setStatus('connecting')
      },
      onConnect: () => {
        for (const entry of registry.current.values()) {
          entry.unsubscribe = subscribeOnClient(
            client,
            entry.destination,
            entry.handler
          )
        }
        setStatus('connected')
        if (hasConnectedBefore) void queryClient.invalidateQueries()
        hasConnectedBefore = true
      },
      onWebSocketClose: () => setStatus('disconnected'),
      onStompError: () => setStatus('disconnected'),
    })
    clientRef.current = client
    client.activate()

    return () => {
      clientRef.current = null
      void client.deactivate()
    }
  }, [queryClient])

  // Onglet endormi ou réseau coupé : à chaque retour, on recharge les données et on relance la connexion
  useEffect(() => {
    const resync = () => {
      if (document.visibilityState !== 'visible') return
      void queryClient.invalidateQueries()
      const client = clientRef.current
      if (client && !client.connected) {
        void client.deactivate().then(() => client.activate())
      }
    }
    document.addEventListener('visibilitychange', resync)
    window.addEventListener('online', resync)
    return () => {
      document.removeEventListener('visibilitychange', resync)
      window.removeEventListener('online', resync)
    }
  }, [queryClient])

  const subscribe = useCallback((destination: string, handler: Handler) => {
    const id = nextId.current++
    const entry: {
      destination: string
      handler: Handler
      unsubscribe?: () => void
    } = {
      destination,
      handler,
    }
    registry.current.set(id, entry)

    const client = clientRef.current
    if (client?.connected) {
      entry.unsubscribe = subscribeOnClient(client, destination, handler)
    }

    return () => {
      entry.unsubscribe?.()
      registry.current.delete(id)
    }
  }, [])

  const value = useMemo(() => ({ status, subscribe }), [status, subscribe])
  return <RealtimeContext value={value}>{children}</RealtimeContext>
}

function subscribeOnClient(
  client: Client,
  destination: string,
  handler: Handler
) {
  const subscription = client.subscribe(destination, (message) =>
    handler(message.body)
  )
  return () => {
    // Le client peut déjà être fermé : se désabonner ne doit jamais faire planter l'app
    try {
      subscription.unsubscribe()
    } catch {
      // rien à faire
    }
  }
}
