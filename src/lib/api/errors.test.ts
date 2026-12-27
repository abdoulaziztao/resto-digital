import { AxiosError, type AxiosResponse } from 'axios'
import { describe, expect, it } from 'vitest'
import { ApiError, toApiError } from './errors'

function axiosErrorWith(
  status: number,
  data: unknown,
  headers: Record<string, string> = {}
) {
  return new AxiosError('fail', 'ERR_BAD_REQUEST', undefined, undefined, {
    status,
    data,
    headers,
  } as unknown as AxiosResponse)
}

describe('toApiError', () => {
  it('lit le message renvoyé par le backend', () => {
    const error = toApiError(axiosErrorWith(400, { message: 'Email invalide' }))
    expect(error.message).toBe('Email invalide')
    expect(error.status).toBe(400)
  })

  it('utilise un message par défaut si le corps est inexploitable', () => {
    const error = toApiError(axiosErrorWith(500, '<html>oups</html>'))
    expect(error.message).toContain('Une erreur est survenue')
  })

  it('détecte une erreur réseau (pas de réponse)', () => {
    const error = toApiError(new AxiosError('Network Error'))
    expect(error.isNetworkError).toBe(true)
    expect(error.message).toContain('Impossible de joindre le serveur')
  })

  it('détecte un 401', () => {
    expect(toApiError(axiosErrorWith(401, {})).isUnauthorized).toBe(true)
  })

  it('renvoie telle quelle une ApiError existante', () => {
    const original = new ApiError('déjà typée', 409)
    expect(toApiError(original)).toBe(original)
  })

  describe('blocage temporaire (429)', () => {
    it("lit la durée dans l'en-tête Retry-After", () => {
      const error = toApiError(
        axiosErrorWith(
          429,
          { message: 'Trop de tentatives' },
          { 'retry-after': '840' }
        )
      )
      expect(error.isRateLimited).toBe(true)
      expect(error.retryAfterSeconds).toBe(840)
    })

    it.each([
      ['Trop de tentatives, réessayez dans 15 minutes', 900],
      ['Trop de requêtes, réessayez dans 42 secondes', 42],
    ])(
      "retrouve la durée dans le message quand l'en-tête est illisible : %s",
      (message, expected) => {
        expect(
          toApiError(axiosErrorWith(429, { message })).retryAfterSeconds
        ).toBe(expected)
      }
    )

    it('renvoie null quand aucune durée n’est disponible', () => {
      expect(
        toApiError(axiosErrorWith(429, { message: 'Doucement' }))
          .retryAfterSeconds
      ).toBeNull()
    })

    it('ne calcule pas de durée pour les autres erreurs', () => {
      expect(
        toApiError(axiosErrorWith(401, { message: 'dans 5 minutes' }))
          .retryAfterSeconds
      ).toBeNull()
    })
  })
})
