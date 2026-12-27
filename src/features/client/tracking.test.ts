import { describe, expect, it } from 'vitest'
import { currentStepIndex, isFinished } from './tracking'

describe('tracking', () => {
  it("donne l'étape en cours", () => {
    expect(currentStepIndex('PENDING')).toBe(0)
    expect(currentStepIndex('READY')).toBe(2)
    expect(currentStepIndex('CANCELLED')).toBe(-1)
  })
  it('arrête le suivi quand la commande est terminée ou annulée', () => {
    expect(isFinished('SERVED')).toBe(true)
    expect(isFinished('CANCELLED')).toBe(true)
    expect(isFinished('PREPARING')).toBe(false)
  })
})
