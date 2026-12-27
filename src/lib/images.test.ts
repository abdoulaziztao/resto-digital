import { describe, expect, it } from 'vitest'
import { MAX_IMAGE_BYTES, validateImageFile } from './images'

describe('validateImageFile', () => {
  it('accepte JPEG et PNG dans la limite de taille', () => {
    expect(validateImageFile({ type: 'image/jpeg', size: 1000 })).toBeNull()
    expect(
      validateImageFile({ type: 'image/png', size: MAX_IMAGE_BYTES })
    ).toBeNull()
  })

  it('refuse les autres formats', () => {
    expect(validateImageFile({ type: 'image/gif', size: 1000 })).toContain(
      'JPEG ou PNG'
    )
    expect(
      validateImageFile({ type: 'application/pdf', size: 1000 })
    ).toContain('JPEG ou PNG')
  })

  it('refuse une image trop lourde', () => {
    expect(
      validateImageFile({ type: 'image/png', size: MAX_IMAGE_BYTES + 1 })
    ).toContain('2 Mo')
  })
})
