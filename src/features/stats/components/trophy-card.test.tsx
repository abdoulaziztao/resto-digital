import { describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { TrophyCard } from './trophy-card'

const dish = (name: string, quantity: number) => ({
  dishId: name,
  name,
  category: 'Plats',
  quantity,
  revenue: quantity * 1000,
})

describe('TrophyCard', () => {
  it('met le plat n°1 en champion et affiche les deux suivants', async () => {
    const screen = await render(
      <TrophyCard
        dishes={[dish('Riz gras', 48), dish('Poulet', 37), dish('Tô', 22)]}
      />
    )
    await expect.element(screen.getByText('Plat champion')).toBeInTheDocument()
    await expect.element(screen.getByText('Riz gras')).toBeInTheDocument()
    await expect.element(screen.getByText('Poulet')).toBeInTheDocument()
    await expect.element(screen.getByText('Tô')).toBeInTheDocument()
  })

  it('invite à patienter quand rien n’est encore vendu', async () => {
    const screen = await render(<TrophyCard dishes={[]} />)
    await expect
      .element(screen.getByText(/dès les premières commandes/))
      .toBeInTheDocument()
  })
})
