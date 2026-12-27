import axios from 'axios'
import { env } from '@/config/env'
import { tokenStorage } from '@/lib/token-storage'
import { toApiError } from './errors'

/**
 * Callback appelé quand le serveur répond 401 (jeton expiré ou invalide).
 * Branché au démarrage de l'app (main.tsx) pour éviter une dépendance
 * circulaire entre le client HTTP, le store et le routeur.
 */
let onUnauthorized: (() => void) | null = null

export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler
}

/**
 * Callback appelé quand le serveur répond 402 (abonnement expiré).
 * Même principe que le 401 : branché dans main.tsx.
 */
let onPaymentRequired: (() => void) | null = null

export function setPaymentRequiredHandler(handler: () => void) {
  onPaymentRequired = handler
}

export const apiClient = axios.create({
  baseURL: `${env.apiUrl}/api`,
  headers: { 'Content-Type': 'application/json' },
  // Render (offre gratuite) peut mettre ~50 s à se réveiller
  timeout: 60_000,
})

apiClient.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  // Un envoi de fichier (FormData) ne doit PAS porter le Content-Type JSON par défaut :
  // le navigateur ajoute lui-même multipart/form-data avec le bon "boundary".
  if (config.data instanceof FormData) config.headers.delete('Content-Type')
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const apiError = toApiError(error)
    // Un 401 sur la requête de login n'est pas une session expirée
    const isLoginRequest =
      axios.isAxiosError(error) && error.config?.url === '/auth/login'
    if (apiError.isUnauthorized && !isLoginRequest) onUnauthorized?.()
    if (apiError.status === 402) onPaymentRequired?.()
    return Promise.reject(apiError)
  }
)
