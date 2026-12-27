import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { ApiError } from '@/lib/api/errors'
import { ForgotPasswordForm } from './forgot-password-form'

const forgotApi = vi.hoisted(() => vi.fn())
vi.mock('../../api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../api')>()),
  forgotPassword: forgotApi,
}))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

async function renderForm() {
  const onSent = vi.fn()
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  })
  const screen = await render(
    <QueryClientProvider client={queryClient}>
      <ForgotPasswordForm onSent={onSent} />
    </QueryClientProvider>
  )
  return {
    screen,
    onSent,
    email: screen.getByLabelText('Email'),
    submit: screen.getByRole('button', { name: /recevoir le lien/i }),
  }
}

describe('ForgotPasswordForm', () => {
  beforeEach(() => vi.clearAllMocks())

  it('exige un email valide', async () => {
    const { screen, submit } = await renderForm()
    await userEvent.click(submit)
    await expect
      .element(screen.getByText('Entre ton adresse email.'))
      .toBeVisible()
    expect(forgotApi).not.toHaveBeenCalled()
  })

  it('envoie la demande et prévient la page', async () => {
    forgotApi.mockResolvedValue(undefined)
    const { email, submit, onSent } = await renderForm()
    await userEvent.fill(email, ' awa@resto.bf ')
    await userEvent.click(submit)
    await vi.waitFor(() => expect(onSent).toHaveBeenCalledWith('awa@resto.bf'))
    expect(forgotApi.mock.calls[0][0]).toBe('awa@resto.bf')
  })

  it('bloque le bouton avec un compte à rebours après un 429', async () => {
    forgotApi.mockRejectedValue(new ApiError('Trop de demandes', 429, null, 90))
    const { screen, email, submit, onSent } = await renderForm()
    await userEvent.fill(email, 'awa@resto.bf')
    await userEvent.click(submit)
    await expect
      .element(screen.getByText('Trop de demandes').first())
      .toBeVisible()
    await expect.element(submit).toBeDisabled()
    expect(onSent).not.toHaveBeenCalled()
  })
})
