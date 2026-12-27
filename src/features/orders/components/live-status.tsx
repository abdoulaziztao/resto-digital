import { useRealtime } from '@/lib/realtime/realtime-context'
import { cn } from '@/lib/utils'

const LABELS = {
  connected: { text: 'En direct', dot: 'bg-emerald-500' },
  connecting: { text: 'Connexion…', dot: 'bg-amber-500 animate-pulse' },
  disconnected: { text: 'Reconnexion…', dot: 'bg-red-500 animate-pulse' },
} as const

/** Indique si les commandes arrivent en direct. Indispensable : un écran figé doit se voir. */
export function LiveStatus() {
  const { status } = useRealtime()
  const { text, dot } = LABELS[status]
  return (
    <span
      role='status'
      className='inline-flex items-center gap-2 rounded-full border bg-card px-3 py-2 text-sm font-medium'
    >
      <span className={cn('size-2 rounded-full', dot)} />
      {text}
    </span>
  )
}
