import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { ApiError } from '@/lib/api/errors'
import { ResetPasswordForm } from './reset-password-form'

const resetApi = vi.hoisted(() => vi.fn())
vi.mock('../../api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../api')>()),
  resetPassword: resetApi,
}))

async function renderForm() {
  const onDone = vi.fn()
  const onLinkRejected = vi.fn()
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  })
  const screen = await render(
    <QueryClientProvider client={queryClient}>
      <ResetPasswordForm
        token='tok-123'
        onDone={onDone}
        onLinkRejected={onLinkRejected}
      />
    </QueryClientProvider>
  )
  const fill = async (confirm = 'nouveaumdp1') => {
    await userEvent.fill(
      screen.getByLabelText('Nouveau mot de passe'),
      'nouveaumdp1'
    )
    await userEvent.fill(
      screen.getByLabelText('Confirmer le mot de passe'),
      confirm
    )
  }
  return {
    screen,
    fill,
    onDone,
    onLinkRejected,
    submit: screen.getByRole('button', { name: /changer le mot de passe/i }),
  }
}

describe('ResetPasswordForm', () => {
  beforeEach(() => vi.clearAllMocks())

  it('refuse deux mots de passe différents', async () => {
    const { screen, fill, submit } = await renderForm()
    await fill('different')
    await userEvent.click(submit)
    await expect
      .element(screen.getByText('Les mots de passe ne correspondent pas.'))
      .toBeVisible()
    expect(resetApi).not.toHaveBeenCalled()
  })

  it('envoie le jeton et le nouveau mot de passe', async () => {
    resetApi.mockResolvedValue(undefined)
    const { fill, submit, onDone } = await renderForm()
    await fill()
    await userEvent.click(submit)
    await vi.waitFor(() => expect(onDone).toHaveBeenCalled())
    expect(resetApi.mock.calls[0][0]).toEqual({
      token: 'tok-123',
      newPassword: 'nouveaumdp1',
    })
  })

  it('signale un lien refusé (400)', async () => {
    resetApi.mockRejectedValue(new ApiError('Lien invalide ou expiré', 400))
    const { fill, submit, onLinkRejected } = await renderForm()
    await fill()
    await userEvent.click(submit)
    await vi.waitFor(() => expect(onLinkRejected).toHaveBeenCalled())
  })

  it('garde le formulaire et affiche l’erreur si c’est un problème réseau', async () => {
    resetApi.mockRejectedValue(
      new ApiError('Impossible de joindre le serveur.', null)
    )
    const { screen, fill, submit, onLinkRejected } = await renderForm()
    await fill()
    await userEvent.click(submit)
    await expect
      .element(screen.getByText('Impossible de joindre le serveur.'))
      .toBeVisible()
    expect(onLinkRejected).not.toHaveBeenCalled()
  })
})
