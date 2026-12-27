import { useEffect, useState } from 'react'

/**
 * Compte à rebours en secondes. `start(n)` lance un décompte de n secondes ;
 * `remaining` vaut 0 quand il est terminé (ou jamais lancé).
 * Basé sur l'heure réelle : reste exact même si l'onglet est en arrière-plan.
 */
export function useCountdown() {
  const [endsAt, setEndsAt] = useState<number | null>(null)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (endsAt === null) return
    const timer = setInterval(() => {
      const current = Date.now()
      setNow(current)
      if (current >= endsAt) clearInterval(timer)
    }, 250)
    return () => clearInterval(timer)
  }, [endsAt])

  const remaining =
    endsAt === null ? 0 : Math.max(0, Math.ceil((endsAt - now) / 1000))

  return {
    remaining,
    start: (seconds: number) => {
      setNow(Date.now())
      setEndsAt(Date.now() + seconds * 1000)
    },
  }
}

/** 905 -> "15:05" */
export function formatCountdown(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}
