import { describe, expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { useNewItems } from './use-new-items'

type Item = { id: string }

describe('useNewItems', () => {
  it('ignore le premier chargement puis signale seulement les nouveautés', async () => {
    const onNew = vi.fn()
    const { rerender } = await renderHook(
      (items: Item[] | undefined) => useNewItems(items, onNew),
      { initialProps: undefined as Item[] | undefined }
    )

    await rerender([{ id: 'a' }])
    expect(onNew).not.toHaveBeenCalled()

    await rerender([{ id: 'a' }, { id: 'b' }])
    expect(onNew).toHaveBeenCalledTimes(1)
    expect(onNew).toHaveBeenCalledWith([{ id: 'b' }])
  })

  it('ne ré-alerte pas pour un élément déjà vu qui revient', async () => {
    const onNew = vi.fn()
    const { rerender } = await renderHook(
      (items: Item[] | undefined) => useNewItems(items, onNew),
      { initialProps: [{ id: 'a' }] as Item[] | undefined }
    )
    await rerender([])
    await rerender([{ id: 'a' }])
    expect(onNew).not.toHaveBeenCalled()
  })
})
