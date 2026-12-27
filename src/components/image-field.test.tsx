import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { ImageField } from './image-field'

const toastError = vi.hoisted(() => vi.fn())
vi.mock('sonner', () => ({ toast: { error: toastError } }))

const upload = vi.fn()
const onChange = vi.fn()

const pick = (screen: Awaited<ReturnType<typeof render>>, file: File) =>
  userEvent.upload(screen.getByLabelText('Photo'), file)

describe('ImageField', () => {
  beforeEach(() => vi.clearAllMocks())

  it('envoie une image valide et renvoie son URL', async () => {
    upload.mockResolvedValue('http://api/uploads/a.png')
    const screen = await render(
      <ImageField value='' onChange={onChange} upload={upload} />
    )
    await pick(screen, new File(['x'], 'a.png', { type: 'image/png' }))
    await vi.waitFor(() =>
      expect(onChange).toHaveBeenCalledWith('http://api/uploads/a.png')
    )
  })

  it('refuse un format non accepté sans appeler le serveur', async () => {
    const screen = await render(
      <ImageField value='' onChange={onChange} upload={upload} />
    )
    // accept="" filtre le sélecteur, mais le code doit aussi se protéger lui-même
    const input = screen.getByLabelText('Photo').element() as HTMLInputElement
    Object.defineProperty(input, 'files', {
      value: [new File(['x'], 'a.gif', { type: 'image/gif' })],
      configurable: true,
    })
    input.dispatchEvent(new Event('change', { bubbles: true }))
    await vi.waitFor(() => expect(toastError).toHaveBeenCalled())
    expect(upload).not.toHaveBeenCalled()
    expect(onChange).not.toHaveBeenCalled()
  })

  it('permet de retirer la photo', async () => {
    const screen = await render(
      <ImageField value='http://x/y.jpg' onChange={onChange} upload={upload} />
    )
    await userEvent.click(screen.getByRole('button', { name: /retirer/i }))
    expect(onChange).toHaveBeenCalledWith('')
  })
})
