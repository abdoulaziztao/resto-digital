import { useIsFetching, useIsMutating } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import { useDelayedFlag } from '@/hooks/use-delayed-flag'

interface NetworkActivityProps {
  /** Attente avant d'afficher la barre de chargement (évite le clignotement sur les requêtes rapides). */
  showAfterMs?: number
  /** Attente à partir de laquelle on prévient que le serveur met du temps à répondre. */
  slowAfterMs?: number
}

/**
 * Retour visuel global : barre de progression en haut dès qu'une requête dure,
 * puis message explicite si le serveur est lent (démarrage à froid de l'hébergement).
 */
export function NetworkActivity({
  showAfterMs = 400,
  slowAfterMs = 5000,
}: NetworkActivityProps) {
  const busy = useIsFetching() + useIsMutating() > 0
  const visible = useDelayedFlag(busy, showAfterMs)
  const slow = useDelayedFlag(busy, slowAfterMs)

  if (!visible) return null

  return (
    <>
      <div
        role='progressbar'
        aria-label='Chargement en cours'
        className='fixed inset-x-0 top-0 z-50 h-1 overflow-hidden bg-primary/15'
      >
        <div className='h-full w-1/3 animate-[progress-slide_1.1s_ease-in-out_infinite] rounded-full bg-primary' />
      </div>
      {slow && (
        <p
          role='status'
          className='fixed start-1/2 top-4 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm shadow-lg'
        >
          <Loader2
            className='size-4 shrink-0 animate-spin'
            aria-hidden='true'
          />
          Le serveur met du temps à répondre, patiente quelques secondes…
        </p>
      )}
    </>
  )
}
