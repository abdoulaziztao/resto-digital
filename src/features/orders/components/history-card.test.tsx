import { describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { buildOrder } from '../test-data'
import { HistoryCard } from './history-card'

describe('HistoryCard', () => {
  it('résume une commande payée', async () => {
    const screen = await render(
      <HistoryCard order={buildOrder({ orderStatus: 'SERVED', paid: true })} />
    )
    await expect.element(screen.getByText('n°12')).toBeInTheDocument()
    await expect
      .element(screen.getByText('2 × Poulet braisé, 1 × Bissap'))
      .toBeInTheDocument()
    await expect.element(screen.getByText('5 500 FCFA')).toBeInTheDocument()
    await expect.element(screen.getByText('Payée')).toBeInTheDocument()
  })

  it('signale une commande annulée', async () => {
    const screen = await render(
      <HistoryCard order={buildOrder({ orderStatus: 'CANCELLED' })} />
    )
    await expect.element(screen.getByText('Annulée')).toBeInTheDocument()
  })
})
