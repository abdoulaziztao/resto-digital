import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { type RestaurantTable } from '../schemas'
import { TableCard } from './table-card'

const table: RestaurantTable = {
  id: 't1',
  number: 'Table 4',
  qrToken: 'tok-4',
  status: 'FREE',
  restaurantId: 'r1',
  active: true,
}
const handlers = {
  onPrint: vi.fn(),
  onToggleActive: vi.fn(),
  onRegenerate: vi.fn(),
  onDelete: vi.fn(),
}
const renderCard = (t: RestaurantTable = table) =>
  render(<TableCard table={t} qrUrl='https://resto.bf/t/tok-4' {...handlers} />)

describe('TableCard', () => {
  beforeEach(() => vi.clearAllMocks())

  it('affiche le nom de la table et son QR code', async () => {
    const screen = await renderCard()
    await expect.element(screen.getByText('Table 4')).toBeVisible()
    await expect
      .element(screen.getByRole('img', { name: 'QR code Table 4' }))
      .toBeVisible()
  })

  it('propose le téléchargement du QR code en PNG', async () => {
    const screen = await renderCard()
    const link = screen.getByRole('link', {
      name: 'Télécharger le QR code Table 4',
    })
    await expect.element(link).toHaveAttribute('download', 'qr-Table 4.png')
    await expect
      .element(link)
      .toHaveAttribute('href', expect.stringContaining('data:image/png'))
  })

  it("déclenche l'impression", async () => {
    const screen = await renderCard()
    await userEvent.click(screen.getByRole('button', { name: /imprimer/i }))
    expect(handlers.onPrint).toHaveBeenCalledWith(table)
  })

  it('désactive une table active depuis le menu', async () => {
    const screen = await renderCard()
    await userEvent.click(
      screen.getByRole('button', { name: 'Autres actions pour Table 4' })
    )
    await userEvent.click(
      screen.getByRole('menuitem', { name: 'Désactiver la table' })
    )
    expect(handlers.onToggleActive).toHaveBeenCalledWith(table, false)
  })

  it("cache l'option d'activation quand le backend n'envoie pas l'état", async () => {
    const screen = await renderCard({ ...table, active: undefined })
    await userEvent.click(
      screen.getByRole('button', { name: 'Autres actions pour Table 4' })
    )
    expect(
      screen.getByRole('menuitem', { name: /désactiver|réactiver/i }).elements()
    ).toHaveLength(0)
  })

  it('signale une table désactivée', async () => {
    const screen = await renderCard({ ...table, active: false })
    await expect.element(screen.getByText('Désactivée')).toBeVisible()
  })
})
