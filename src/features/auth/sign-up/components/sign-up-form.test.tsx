import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { ApiError } from '@/lib/api/errors'
import { tokenStorage } from '@/lib/token-storage'
import { SignUpForm } from './sign-up-form'

const navigate = vi.hoisted(() => vi.fn())
const registerApi = vi.hoisted(() => vi.fn())
const loginApi = vi.hoisted(() => vi.fn())

vi.mock('../../api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../api')>()),
  register: registerApi,
  login: loginApi,
}))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))
vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tanstack/react-router')>()),
  useNavigate: () => navigate,
}))

async function renderForm() {
  const onVerificationRequired = vi.fn()
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  })
  const screen = await render(
    <QueryClientProvider client={queryClient}>
      <SignUpForm onVerificationRequired={onVerificationRequired} />
    </QueryClientProvider>
  )
  const fill = async () => {
    await userEvent.fill(screen.getByLabelText('Nom du restaurant'), 'Chez Awa')
    await userEvent.fill(screen.getByLabelText('Ton nom'), 'Awa Traoré')
    await userEvent.fill(screen.getByLabelText('Email'), 'awa@resto.bf')
    await userEvent.fill(
      screen.getByLabelText('Mot de passe', { exact: true }),
      'motdepasse'
    )
    await userEvent.fill(
      screen.getByLabelText('Confirmer le mot de passe'),
      'motdepasse'
    )
  }
  return {
    screen,
    fill,
    submit: screen.getByRole('button', { name: /créer mon compte/i }),
    onVerificationRequired,
  }
}

describe('SignUpForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    tokenStorage.clear()
  })

  it('valide les champs vides sans appeler le serveur', async () => {
    const { screen, submit } = await renderForm()
    await userEvent.click(submit)
    await expect
      .element(screen.getByText('Entre le nom de ton restaurant.'))
      .toBeVisible()
    await expect.element(screen.getByText('Entre ton nom.')).toBeVisible()
    expect(registerApi).not.toHaveBeenCalled()
  })

  it('demande la confirmation de l’email quand le backend l’exige', async () => {
    registerApi.mockResolvedValue({
      email: 'awa@resto.bf',
      verificationRequired: true,
    })
    const { fill, submit, onVerificationRequired } = await renderForm()
    await fill()
    await userEvent.click(submit)

    await vi.waitFor(() =>
      expect(onVerificationRequired).toHaveBeenCalledWith('awa@resto.bf')
    )
    expect(registerApi.mock.calls[0][0]).toEqual({
      restaurantName: 'Chez Awa',
      ownerName: 'Awa Traoré',
      email: 'awa@resto.bf',
      password: 'motdepasse',
    })
    expect(loginApi).not.toHaveBeenCalled()
  })

  it('renvoie vers la connexion quand aucune confirmation n’est exigée', async () => {
    registerApi.mockResolvedValue({
      email: 'awa@resto.bf',
      verificationRequired: false,
    })
    const { fill, submit } = await renderForm()
    await fill()
    await userEvent.click(submit)

    await vi.waitFor(() =>
      expect(navigate).toHaveBeenCalledWith({
        to: '/sign-in',
        search: { registered: true },
      })
    )
    expect(loginApi).not.toHaveBeenCalled()
    expect(tokenStorage.get()).toBeNull()
  })

  it('affiche un compte à rebours quand les inscriptions sont limitées (429)', async () => {
    registerApi.mockRejectedValue(
      new ApiError('Trop de requêtes', 429, null, 120)
    )
    const { screen, fill, submit } = await renderForm()
    await fill()
    await userEvent.click(submit)

    await expect.element(screen.getByText('Trop d’inscriptions')).toBeVisible()
    await expect.element(submit).toBeDisabled()
  })
})
