import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { buildOrder } from '../test-data'
import { OrderCard } from './order-card'

const NOW = new Date('2026-12-20T10:03:00Z')
const onChangeStatus = vi.fn()
const onMarkPaid = vi.fn()

function renderCard(
  overrides: Parameters<typeof buildOrder>[0] = {},
  busy = false
) {
  return render(
    <OrderCard
      order={buildOrder(overrides)}
      busy={busy}
      now={NOW}
      onChangeStatus={onChangeStatus}
      onMarkPaid={onMarkPaid}
    />
  )
}

describe('OrderCard', () => {
  beforeEach(() => vi.clearAllMocks())

  it('affiche le numéro, la table, les plats, les notes et le total', async () => {
    const screen = await renderCard()
    await expect.element(screen.getByText('n°12')).toBeVisible()
    await expect.element(screen.getByText('Table 4')).toBeInTheDocument()
    await expect.element(screen.getByText('Poulet braisé')).toBeVisible()
    await expect.element(screen.getByText('sans piment')).toBeVisible()
    await expect.element(screen.getByText('5 500 FCFA')).toBeVisible()
    await expect.element(screen.getByText('À payer')).toBeVisible()
    await expect.element(screen.getByText(/il y a 3 minutes/)).toBeVisible()
  })

  it("propose l'étape suivante et la déclenche", async () => {
    const screen = await renderCard({ orderStatus: 'PENDING' })
    await userEvent.click(screen.getByRole('button', { name: 'Préparer' }))
    expect(onChangeStatus).toHaveBeenCalledWith('o-1', 'PREPARING')
  })

  it('encaisse la commande', async () => {
    const screen = await renderCard()
    await userEvent.click(screen.getByRole('button', { name: /encaisser/i }))
    expect(onMarkPaid).toHaveBeenCalledWith('o-1')
  })

  it("demande confirmation avant d'annuler", async () => {
    const screen = await renderCard()
    await userEvent.click(
      screen.getByRole('button', { name: /annuler la commande n°12/i })
    )
    expect(onChangeStatus).not.toHaveBeenCalled()
    await userEvent.click(
      screen.getByRole('button', { name: 'Annuler la commande' })
    )
    expect(onChangeStatus).toHaveBeenCalledWith('o-1', 'CANCELLED')
  })

  it("n'affiche ni annulation ni encaissement quand ce n'est plus possible", async () => {
    const screen = await renderCard({ orderStatus: 'READY', paid: true })
    expect(
      screen.getByRole('button', { name: /annuler/i }).elements()
    ).toHaveLength(0)
    expect(
      screen.getByRole('button', { name: /encaisser/i }).elements()
    ).toHaveLength(0)
    await expect.element(screen.getByText('Payée')).toBeVisible()
  })

  it('bloque les boutons pendant le traitement', async () => {
    const screen = await renderCard({}, true)
    await expect
      .element(screen.getByRole('button', { name: 'Préparer' }))
      .toBeDisabled()
    await expect
      .element(screen.getByRole('button', { name: /encaisser/i }))
      .toBeDisabled()
  })
})
