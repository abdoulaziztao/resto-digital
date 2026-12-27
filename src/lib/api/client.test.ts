import { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { tokenStorage } from '@/lib/token-storage'
import { apiClient, setUnauthorizedHandler } from './client'
import { ApiError } from './errors'

/** Adaptateur factice : on contrôle la réponse sans réseau. */
function fakeServer(status: number, data: unknown = {}) {
  const seen: InternalAxiosRequestConfig[] = []
  apiClient.defaults.adapter = async (config) => {
    seen.push(config)
    const response = { data, status, statusText: '', headers: {}, config }
    if (status >= 400) {
      throw new AxiosError('fail', 'ERR', config, undefined, response)
    }
    return response
  }
  return seen
}

describe('apiClient', () => {
  const onUnauthorized = vi.fn()

  afterEach(() => {
    tokenStorage.clear()
    onUnauthorized.mockReset()
  })

  it("ajoute l'en-tête Bearer quand un jeton existe", async () => {
    tokenStorage.set('abc123')
    const seen = fakeServer(200)
    await apiClient.get('/me')
    expect(seen[0].headers.Authorization).toBe('Bearer abc123')
  })

  it('laisse le navigateur gérer le Content-Type des envois de fichiers', async () => {
    const seen = fakeServer(200)
    await apiClient.post('/images', new FormData())
    expect(seen[0].headers.getContentType()).not.toContain('application/json')
  })

  it('garde le Content-Type JSON pour les requêtes normales', async () => {
    const seen = fakeServer(200)
    await apiClient.post('/orders', { a: 1 })
    expect(String(seen[0].headers.getContentType())).toContain(
      'application/json'
    )
  })

  it("n'ajoute pas d'en-tête sans jeton", async () => {
    const seen = fakeServer(200)
    await apiClient.get('/me')
    expect(seen[0].headers.Authorization).toBeUndefined()
  })

  it('convertit les erreurs en ApiError avec le message du backend', async () => {
    fakeServer(400, { status: 400, message: 'Email invalide' })
    const error = await apiClient.get('/x').catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).message).toBe('Email invalide')
  })

  it('appelle le gestionnaire de session expirée sur un 401', async () => {
    setUnauthorizedHandler(onUnauthorized)
    fakeServer(401, { message: 'Jeton expiré' })
    await apiClient.get('/me').catch(() => undefined)
    expect(onUnauthorized).toHaveBeenCalledOnce()
  })

  it('ne le déclenche pas pour un échec de connexion', async () => {
    setUnauthorizedHandler(onUnauthorized)
    fakeServer(401, { message: 'Identifiants invalides' })
    await apiClient.post('/auth/login', {}).catch(() => undefined)
    expect(onUnauthorized).not.toHaveBeenCalled()
  })
})
