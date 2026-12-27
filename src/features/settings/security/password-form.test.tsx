import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { ApiError } from '@/lib/api/errors'
import { tokenStorage } from '@/lib/token-storage'
import { PasswordForm } from './password-form'

const changeApi = vi.hoisted(() => vi.fn())
vi.mock('../api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../api')>()),
  changePassword: changeApi,
}))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

async function renderForm() {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  })
  const screen = await render(
    <QueryClientProvider client={queryClient}>
      <PasswordForm />
    </QueryClientProvider>
  )
  const fill = async () => {
    await userEvent.fill(
      screen.getByLabelText('Mot de passe actuel', { exact: true }),
      'ancien-mdp'
    )
    await userEvent.fill(
      screen.getByLabelText('Nouveau mot de passe', { exact: true }),
      'nouveau-mdp'
    )
    await userEvent.fill(
      screen.getByLabelText('Confirmer le nouveau mot de passe'),
      'nouveau-mdp'
    )
  }
  return {
    screen,
    fill,
    submit: screen.getByRole('button', { name: 'Changer le mot de passe' }),
  }
}

describe('PasswordForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    tokenStorage.clear()
  })

  it('valide sans appeler le serveur', async () => {
    const { screen, submit } = await renderForm()
    await userEvent.click(submit)
    await expect
      .element(screen.getByText('Entre ton mot de passe actuel.'))
      .toBeVisible()
    expect(changeApi).not.toHaveBeenCalled()
  })

  it('garde le nouveau jeton renvoyé par le backend pour rester connecté', async () => {
    changeApi.mockResolvedValue('nouveau-jeton')
    const { fill, submit } = await renderForm()
    await fill()
    await userEvent.click(submit)
    await vi.waitFor(() => expect(tokenStorage.get()).toBe('nouveau-jeton'))
    expect(changeApi.mock.calls[0][0]).toEqual({
      currentPassword: 'ancien-mdp',
      newPassword: 'nouveau-mdp',
    })
  })

  it('affiche l’erreur du serveur (mot de passe actuel incorrect) sans toucher au jeton', async () => {
    tokenStorage.set('ancien-jeton')
    changeApi.mockRejectedValue(
      new ApiError('Le mot de passe actuel est incorrect', 400)
    )
    const { screen, fill, submit } = await renderForm()
    await fill()
    await userEvent.click(submit)
    await expect
      .element(screen.getByText('Le mot de passe actuel est incorrect'))
      .toBeVisible()
    expect(tokenStorage.get()).toBe('ancien-jeton')
  })
})
