import { act } from 'react'
import { describe, expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { formatCountdown, useCountdown } from './use-countdown'

describe('formatCountdown', () => {
  it.each([
    [0, '0:00'],
    [9, '0:09'],
    [60, '1:00'],
    [905, '15:05'],
  ])('%i s -> %s', (seconds, expected) => {
    expect(formatCountdown(seconds)).toBe(expected)
  })
})

describe('useCountdown', () => {
  it('démarre à 0, compte à rebours, puis revient à 0', async () => {
    const { result } = await renderHook(() => useCountdown())
    expect(result.current.remaining).toBe(0)

    await act(async () => result.current.start(2))
    expect(result.current.remaining).toBeGreaterThan(0)

    await expect.poll(() => result.current.remaining, { timeout: 4000 }).toBe(0)
  })
})
