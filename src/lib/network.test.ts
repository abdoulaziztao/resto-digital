import { describe, expect, it } from 'vitest'
import { isLocalAddress } from './network'

describe('isLocalAddress', () => {
  it('reconnaît localhost et le réseau local', () => {
    expect(isLocalAddress('http://localhost:5173')).toBe(true)
    expect(isLocalAddress('http://127.0.0.1:5173')).toBe(true)
    expect(isLocalAddress('http://192.168.1.20:5173')).toBe(true)
    expect(isLocalAddress('http://10.0.0.4')).toBe(true)
    expect(isLocalAddress('http://172.20.1.1')).toBe(true)
    expect(isLocalAddress('http://mon-pc.local')).toBe(true)
  })
  it('laisse passer une vraie adresse publique', () => {
    expect(isLocalAddress('https://resto.exemple.com')).toBe(false)
    expect(isLocalAddress('http://172.32.0.1')).toBe(false)
    expect(isLocalAddress('pas une url')).toBe(false)
  })
})
