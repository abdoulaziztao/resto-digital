import { QueryClient } from '@tanstack/react-query'
import { afterEach, describe, expect, it } from 'vitest'
import { tokenStorage } from '@/lib/token-storage'
import { endSession, hasSession, startSession } from './session'

describe('session', () => {
  afterEach(() => tokenStorage.clear())

  it('démarre une session en gardant le jeton', () => {
    expect(hasSession()).toBe(false)
    startSession('jwt')
    expect(hasSession()).toBe(true)
    expect(tokenStorage.get()).toBe('jwt')
  })

  it('termine la session : jeton ET cache effacés', () => {
    const queryClient = new QueryClient()
    queryClient.setQueryData(['me'], { name: 'Ancien compte' })
    startSession('jwt')

    endSession(queryClient)

    expect(hasSession()).toBe(false)
    expect(queryClient.getQueryData(['me'])).toBeUndefined()
  })
})
