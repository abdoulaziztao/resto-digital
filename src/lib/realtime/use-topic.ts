import { useEffect, useRef } from 'react'
import { type z } from 'zod'
import { useRealtime } from './realtime-context'

/**
 * Écoute un canal temps réel. Chaque message est validé avec le schéma zod :
 * un message mal formé est ignoré (jamais d'exception dans le flux temps réel).
 * `onMessage` peut changer à chaque rendu sans provoquer de réabonnement.
 */
export function useTopic<S extends z.ZodType>(
  destination: string | null,
  schema: S,
  onMessage: (message: z.infer<S>) => void
) {
  const { subscribe } = useRealtime()
  const handlerRef = useRef(onMessage)

  useEffect(() => {
    handlerRef.current = onMessage
  })

  useEffect(() => {
    if (!destination) return
    return subscribe(destination, (rawBody) => {
      let json: unknown
      try {
        json = JSON.parse(rawBody)
      } catch {
        return
      }
      const parsed = schema.safeParse(json)
      if (parsed.success) handlerRef.current(parsed.data)
      else if (import.meta.env.DEV)
        console.warn('Message temps réel ignoré', destination, parsed.error) // eslint-disable-line no-console
    })
  }, [destination, schema, subscribe])
}
