import { describe, expect, it } from 'vitest'
import {
  dishToFormValues,
  nextDisplayOrder,
  sortByDisplayOrder,
  toCategoryRequest,
  toDishRequest,
} from './mappers'
import {
  dishFormSchema,
  categoryFormSchema,
  type Dish,
  type DishFormValues,
} from './schemas'

const form: DishFormValues = {
  name: 'Poulet braisé',
  description: '',
  price: '2500',
  stockQty: '',
  imageUrl: '',
  available: true,
}

describe('toDishRequest', () => {
  it('convertit le texte du formulaire en valeurs attendues par le backend', () => {
    expect(toDishRequest(form, 'cat-1', 3)).toEqual({
      name: 'Poulet braisé',
      description: null,
      price: 2500,
      available: true,
      displayOrder: 3,
      stockQty: null,
      imageUrl: null,
      categoryId: 'cat-1',
    })
  })

  it('garde le stock, la description et la photo quand ils sont remplis', () => {
    const request = toDishRequest(
      {
        ...form,
        description: ' Avec attiéké ',
        stockQty: '12',
        imageUrl: 'http://x/y.jpg',
      },
      'cat-1',
      1
    )
    expect(request).toMatchObject({
      description: 'Avec attiéké',
      stockQty: 12,
      imageUrl: 'http://x/y.jpg',
    })
  })

  it('accepte un stock de 0 (épuisé) sans le confondre avec "vide"', () => {
    expect(toDishRequest({ ...form, stockQty: '0' }, 'c', 1).stockQty).toBe(0)
  })
})

describe('toCategoryRequest', () => {
  it('envoie null pour une description vide', () => {
    expect(
      toCategoryRequest({ name: 'Boissons', description: '  ' }, 2)
    ).toEqual({
      name: 'Boissons',
      description: null,
      displayOrder: 2,
    })
  })
})

describe('dishToFormValues', () => {
  it('prépare un formulaire vide pour un nouveau plat (disponible par défaut)', () => {
    expect(dishToFormValues()).toEqual({
      name: '',
      description: '',
      price: '',
      stockQty: '',
      imageUrl: '',
      available: true,
    })
  })

  it('remplit le formulaire depuis un plat existant', () => {
    const dish: Dish = {
      id: 'd',
      name: 'Bissap',
      description: null,
      price: 500,
      available: false,
      displayOrder: 1,
      stockQty: 0,
      imageUrl: null,
      categoryId: 'c',
    }
    expect(dishToFormValues(dish)).toMatchObject({
      name: 'Bissap',
      price: '500',
      stockQty: '0',
      available: false,
    })
  })
})

describe('ordre d’affichage', () => {
  it('trie par ordre puis par nom', () => {
    const sorted = sortByDisplayOrder([
      { name: 'Zeste', displayOrder: 1 },
      { name: 'Alpha', displayOrder: 2 },
      { name: 'Beta', displayOrder: 1 },
    ])
    expect(sorted.map((i) => i.name)).toEqual(['Beta', 'Zeste', 'Alpha'])
  })

  it('place un nouvel élément à la fin', () => {
    expect(nextDisplayOrder([])).toBe(1)
    expect(nextDisplayOrder([{ displayOrder: 1 }, { displayOrder: 5 }])).toBe(6)
  })
})

describe('validation des formulaires', () => {
  it.each([
    ['', 'Entre un prix'],
    ['12,5', 'Entre un prix'],
    ['2 500', 'Entre un prix'],
    ['0', 'supérieur à 0'],
  ])('refuse le prix "%s"', (price, message) => {
    const result = dishFormSchema.safeParse({ ...form, price })
    expect(result.success).toBe(false)
    expect(JSON.stringify(result.error?.issues)).toContain(message)
  })

  it('refuse un nom vide et un stock non entier', () => {
    expect(dishFormSchema.safeParse({ ...form, name: '  ' }).success).toBe(
      false
    )
    expect(dishFormSchema.safeParse({ ...form, stockQty: '3.5' }).success).toBe(
      false
    )
  })

  it('refuse une catégorie sans nom', () => {
    expect(
      categoryFormSchema.safeParse({ name: '', description: '' }).success
    ).toBe(false)
  })
})
