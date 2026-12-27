import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { type Dish } from '../schemas'
import { DishCard } from './dish-card'

const dish: Dish = {
  id: 'd1',
  name: 'Poulet braisé',
  description: 'Avec attiéké',
  price: 2500,
  available: true,
  displayOrder: 1,
  stockQty: null,
  imageUrl: null,
  categoryId: 'c1',
}

const handlers = {
  onToggleAvailable: vi.fn(),
  onEdit: vi.fn(),
  onDelete: vi.fn(),
}

describe('DishCard', () => {
  beforeEach(() => vi.clearAllMocks())

  it('affiche le nom, la description et le prix en FCFA', async () => {
    const screen = await render(
      <DishCard dish={dish} busy={false} {...handlers} />
    )
    await expect.element(screen.getByText('Poulet braisé')).toBeVisible()
    await expect.element(screen.getByText('Avec attiéké')).toBeVisible()
    await expect.element(screen.getByText('2 500 FCFA')).toBeVisible()
  })

  it('bascule la disponibilité', async () => {
    const screen = await render(
      <DishCard dish={dish} busy={false} {...handlers} />
    )
    await userEvent.click(
      screen.getByRole('switch', { name: 'Poulet braisé disponible' })
    )
    expect(handlers.onToggleAvailable).toHaveBeenCalledWith(dish, false)
  })

  it('signale un plat épuisé', async () => {
    const screen = await render(
      <DishCard
        dish={{ ...dish, available: false }}
        busy={false}
        {...handlers}
      />
    )
    await expect.element(screen.getByText('Épuisé')).toBeVisible()
  })

  it('déclenche la modification et la suppression', async () => {
    const screen = await render(
      <DishCard dish={dish} busy={false} {...handlers} />
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'Modifier Poulet braisé' })
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'Supprimer Poulet braisé' })
    )
    expect(handlers.onEdit).toHaveBeenCalledWith(dish)
    expect(handlers.onDelete).toHaveBeenCalledWith(dish)
  })

  it('bloque l’interrupteur pendant l’enregistrement', async () => {
    const screen = await render(<DishCard dish={dish} busy {...handlers} />)
    await expect.element(screen.getByRole('switch')).toBeDisabled()
  })
})
