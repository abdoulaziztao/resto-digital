import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { ApiError } from '@/lib/api/errors'
import { tokenStorage } from '@/lib/token-storage'
import { UserAuthForm } from './user-auth-form'

const navigate = vi.hoisted(() => vi.fn())
const loginApi = vi.hoisted(() => vi.fn())
const resendApi = vi.hoisted(() => vi.fn())

vi.mock('../../api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../api')>()),
  login: loginApi,
  resendVerification: resendApi,
}))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  return {
    ...actual,
    useNavigate: () => navigate,
    Link: ({
      children,
      to,
      className,
    }: {
      children?: React.ReactNode
      to: string
      className?: string
    }) => (
      <a href={to} className={className}>
        {children}
      </a>
    ),
  }
})

async function renderForm(redirectTo?: string) {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  })
  const screen = await render(
    <QueryClientProvider client={queryClient}>
      <UserAuthForm redirectTo={redirectTo} />
    </QueryClientProvider>
  )
  return {
    email: screen.getByLabelText('Email'),
    password: screen.getByLabelText('Mot de passe'),
    submit: screen.getByRole('button', { name: /se connecter/i }),
    screen,
  }
}

const SESSION = {
  token: 'jwt-token',
  role: 'ADMIN',
  restaurantId: 'r-1',
  name: 'Awa Traoré',
}

describe('UserAuthForm', () => {
  beforeEach(() => vi.clearAllMocks())
  afterEach(() => tokenStorage.clear())

  it('affiche les champs et le lien mot de passe oublié', async () => {
    const { screen } = await renderForm()
    await expect.element(screen.getByLabelText('Email')).toBeVisible()
    await expect.element(screen.getByLabelText('Mot de passe')).toBeVisible()
    await expect
      .element(screen.getByRole('link', { name: /mot de passe oublié/i }))
      .toHaveAttribute('href', '/forgot-password')
  })

  it('valide les champs vides sans appeler le serveur', async () => {
    const { screen, submit } = await renderForm()
    await userEvent.click(submit)
    await expect
      .element(screen.getByText('Entre ton adresse email.'))
      .toBeVisible()
    await expect
      .element(screen.getByText('Entre ton mot de passe.'))
      .toBeVisible()
    expect(loginApi).not.toHaveBeenCalled()
  })

  it('refuse un email mal formé', async () => {
    const { screen, email, password, submit } = await renderForm()
    await userEvent.fill(email, 'pas-un-email')
    await userEvent.fill(password, 'motdepasse')
    await userEvent.click(submit)
    await expect
      .element(screen.getByText('Adresse email invalide.'))
      .toBeVisible()
    expect(loginApi).not.toHaveBeenCalled()
  })

  it('connecte, garde le jeton et va au tableau de bord', async () => {
    loginApi.mockResolvedValue(SESSION)
    const { email, password, submit } = await renderForm()
    await userEvent.fill(email, 'awa@resto.bf')
    await userEvent.fill(password, 'motdepasse')
    await userEvent.click(submit)

    await vi.waitFor(() => expect(navigate).toHaveBeenCalled())
    expect(loginApi.mock.calls[0][0]).toEqual({
      email: 'awa@resto.bf',
      password: 'motdepasse',
    })
    expect(tokenStorage.get()).toBe('jwt-token')
    expect(navigate).toHaveBeenCalledWith({ to: '/orders', replace: true })
  })

  it('retourne à la page demandée si elle est interne', async () => {
    loginApi.mockResolvedValue(SESSION)
    const { email, password, submit } = await renderForm('/staff')
    await userEvent.fill(email, 'awa@resto.bf')
    await userEvent.fill(password, 'motdepasse')
    await userEvent.click(submit)
    await vi.waitFor(() => expect(navigate).toHaveBeenCalled())
    expect(navigate).toHaveBeenCalledWith({ to: '/staff', replace: true })
  })

  it('ignore une redirection vers un site externe', async () => {
    loginApi.mockResolvedValue(SESSION)
    const { email, password, submit } = await renderForm('https://evil.com')
    await userEvent.fill(email, 'awa@resto.bf')
    await userEvent.fill(password, 'motdepasse')
    await userEvent.click(submit)
    await vi.waitFor(() => expect(navigate).toHaveBeenCalled())
    expect(navigate).toHaveBeenCalledWith({ to: '/orders', replace: true })
  })

  it('ne garde aucun jeton et ne redirige pas si la connexion échoue', async () => {
    loginApi.mockRejectedValue(new Error('Identifiants invalides'))
    const { email, password, submit } = await renderForm()
    await userEvent.fill(email, 'awa@resto.bf')
    await userEvent.fill(password, 'mauvais')
    await userEvent.click(submit)
    await vi.waitFor(() => expect(loginApi).toHaveBeenCalled())
    expect(tokenStorage.get()).toBeNull()
    expect(navigate).not.toHaveBeenCalled()
  })

  describe('protection contre les essais répétés', () => {
    async function fillAndSubmit(
      screen: Awaited<ReturnType<typeof renderForm>>
    ) {
      await userEvent.fill(screen.email, 'awa@resto.bf')
      await userEvent.fill(screen.password, 'mauvais')
      await userEvent.click(screen.submit)
    }

    it('affiche le blocage avec compte à rebours et bloque le bouton', async () => {
      loginApi.mockRejectedValue(
        new ApiError('Trop de tentatives', 429, {}, 900)
      )
      const form = await renderForm()
      await fillAndSubmit(form)

      await expect
        .element(form.screen.getByRole('alert'))
        .toHaveTextContent('15:00')
      await expect.element(form.submit).toBeDisabled()
    })

    it('utilise une attente par défaut si le serveur ne donne pas la durée', async () => {
      loginApi.mockRejectedValue(new ApiError('Trop de tentatives', 429))
      const form = await renderForm()
      await fillAndSubmit(form)
      await expect
        .element(form.screen.getByRole('alert'))
        .toHaveTextContent('1:00')
    })

    it('rend la main une fois le délai écoulé', async () => {
      loginApi.mockRejectedValue(new ApiError('Trop de tentatives', 429, {}, 1))
      const form = await renderForm()
      await fillAndSubmit(form)
      await expect.element(form.submit).toBeDisabled()
      await expect.element(form.submit, { timeout: 4000 }).toBeEnabled()
    })

    it('prévient du blocage dès le 3e échec, sans bloquer', async () => {
      loginApi.mockRejectedValue(new ApiError('Identifiants invalides', 401))
      const form = await renderForm()
      await fillAndSubmit(form)
      await fillAndSubmit(form)
      expect(
        form.screen.getByText(/après 5 essais ratés/).elements()
      ).toHaveLength(0)
      await fillAndSubmit(form)
      await expect
        .element(form.screen.getByText(/après 5 essais ratés/))
        .toBeVisible()
      await expect.element(form.submit).toBeEnabled()
    })
  })
  it('propose de renvoyer le lien quand l’email n’est pas confirmé', async () => {
    loginApi.mockRejectedValue(
      new ApiError('Email non confirmé', 403, { code: 'EMAIL_NOT_VERIFIED' })
    )
    resendApi.mockResolvedValue(undefined)
    const { screen, email, password, submit } = await renderForm()
    await userEvent.fill(email, 'awa@resto.bf')
    await userEvent.fill(password, 'motdepasse')
    await userEvent.click(submit)

    await expect
      .element(screen.getByText(/pas encore confirmée/i))
      .toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: /renvoyer/i }))
    await vi.waitFor(() =>
      expect(resendApi.mock.calls[0][0]).toBe('awa@resto.bf')
    )
  })
})
