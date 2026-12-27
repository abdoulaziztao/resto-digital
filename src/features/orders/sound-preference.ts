import { useState } from 'react'

const KEY = 'resto-digital.order-sound'

function read(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'off' // activé par défaut
  } catch {
    return true
  }
}

/** Son d'alerte à l'arrivée d'une commande : préférence gardée sur cet appareil. */
export function useSoundPreference() {
  const [enabled, setEnabled] = useState(read)

  function toggle() {
    const next = !enabled
    setEnabled(next)
    try {
      localStorage.setItem(KEY, next ? 'on' : 'off')
    } catch {
      // la préférence ne sera simplement pas retenue
    }
    return next
  }

  return { enabled, toggle }
}
