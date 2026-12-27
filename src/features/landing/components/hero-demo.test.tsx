import { describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { HeroDemo } from './hero-demo'

describe('HeroDemo', () => {
  it('garde le bouton désactivé tant que le panier est vide', async () => {
    const screen = await render(<HeroDemo />)
    await expect
      .element(screen.getByRole('button', { name: 'Choisis un plat' }))
      .toBeDisabled()
  })

  it('envoie la commande en cuisine puis vide le panier', async () => {
    const screen = await render(<HeroDemo />)
    await userEvent.click(
      screen.getByRole('button', { name: 'Ajouter Riz gras' })
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'Ajouter un Riz gras' })
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'Ajouter Bissap' })
    )
    await userEvent.click(
      screen.getByRole('button', { name: /envoyer la commande/i })
    )

    await expect
      .element(screen.getByText('Table 4 · Commande n° 12'))
      .toBeVisible()
    await expect.element(screen.getByText('2 × Riz gras')).toBeVisible()
    await expect.element(screen.getByText('1 × Bissap')).toBeVisible()
    await expect
      .element(screen.getByRole('button', { name: 'Choisis un plat' }))
      .toBeDisabled()
  })

  it('numérote les commandes suivantes', async () => {
    const screen = await render(<HeroDemo />)
    for (let i = 0; i < 2; i++) {
      await userEvent.click(
        screen.getByRole('button', { name: 'Ajouter Bissap' })
      )
      await userEvent.click(
        screen.getByRole('button', { name: /envoyer la commande/i })
      )
    }
    await expect
      .element(screen.getByText('Table 4 · Commande n° 13'))
      .toBeVisible()
    await expect
      .element(screen.getByText('Table 4 · Commande n° 12'))
      .toBeVisible()
  })
})
