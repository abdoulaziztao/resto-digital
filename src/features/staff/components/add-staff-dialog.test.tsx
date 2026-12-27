import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { AddStaffDialog } from './add-staff-dialog'

const createApi = vi.hoisted(() => vi.fn())
vi.mock('../api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../api')>()),
  createStaff: createApi,
}))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

async function renderDialog() {
  const onOpenChange = vi.fn()
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  })
  const screen = await render(
    <QueryClientProvider client={queryClient}>
      <AddStaffDialog open onOpenChange={onOpenChange} />
    </QueryClientProvider>
  )
  return { screen, onOpenChange }
}

describe('AddStaffDialog', () => {
  beforeEach(() => vi.clearAllMocks())

  it('valide les champs sans appeler le serveur', async () => {
    const { screen } = await renderDialog()
    await userEvent.click(screen.getByRole('button', { name: 'Ajouter' }))
    await expect
      .element(screen.getByText('Entre le nom de l’employé.'))
      .toBeVisible()
    expect(createApi).not.toHaveBeenCalled()
  })

  it('crée l’employé puis ferme la fenêtre', async () => {
    createApi.mockResolvedValue(undefined)
    const { screen, onOpenChange } = await renderDialog()
    await userEvent.fill(screen.getByLabelText('Nom'), 'Moussa')
    await userEvent.fill(screen.getByLabelText('Email'), 'moussa@r.bf')
    await userEvent.fill(screen.getByLabelText('Mot de passe'), 'motdepasse')
    await userEvent.click(screen.getByRole('button', { name: 'Ajouter' }))
    await vi.waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
    expect(createApi.mock.calls[0][0]).toEqual({
      name: 'Moussa',
      email: 'moussa@r.bf',
      password: 'motdepasse',
    })
  })
})
