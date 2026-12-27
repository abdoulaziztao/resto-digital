import { describe, expect, it } from 'vitest'
import {
  buildTableNumbers,
  findDuplicates,
  nextTableNumber,
  sortTables,
  tableQrUrl,
} from './mappers'
import { addTablesFormSchema } from './schemas'

const t = (number: string) => ({ number })

describe('tableQrUrl', () => {
  it("construit l'adresse de la page client", () => {
    expect(tableQrUrl('https://resto.bf', 'abc-123')).toBe(
      'https://resto.bf/t/abc-123'
    )
  })
  it('ignore un slash final', () => {
    expect(tableQrUrl('https://resto.bf/', 'abc')).toBe(
      'https://resto.bf/t/abc'
    )
  })
})

describe('buildTableNumbers', () => {
  it('numérote à partir du premier numéro', () => {
    expect(
      buildTableNumbers({ prefix: 'Table', start: '3', count: '3' })
    ).toEqual(['Table 3', 'Table 4', 'Table 5'])
  })
  it('fonctionne sans nom de zone', () => {
    expect(buildTableNumbers({ prefix: '', start: '1', count: '2' })).toEqual([
      '1',
      '2',
    ])
  })
})

describe('nextTableNumber', () => {
  it('propose le numéro suivant le plus grand déjà utilisé', () => {
    expect(nextTableNumber([t('Table 1'), t('Table 7'), t('Terrasse 3')])).toBe(
      8
    )
  })
  it('commence à 1 sans table ni numéro', () => {
    expect(nextTableNumber([])).toBe(1)
    expect(nextTableNumber([t('VIP')])).toBe(1)
  })
})

describe('findDuplicates', () => {
  it('repère les noms déjà pris sans tenir compte de la casse', () => {
    expect(
      findDuplicates(
        ['Table 1', 'table 2', 'Table 3'],
        [t('TABLE 2'), t('Table 9')]
      )
    ).toEqual(['table 2'])
  })
})

describe('sortTables', () => {
  it('trie dans l’ordre naturel : 2 avant 10', () => {
    expect(
      sortTables([t('Table 10'), t('Table 2'), t('Table 1')]).map(
        (x) => x.number
      )
    ).toEqual(['Table 1', 'Table 2', 'Table 10'])
  })
})

describe('addTablesFormSchema', () => {
  it.each([
    ['0', '1'],
    ['1', '0'],
    ['1', '51'],
    ['a', '1'],
    ['1', '1.5'],
  ])('refuse start=%s count=%s', (start, count) => {
    expect(
      addTablesFormSchema.safeParse({ prefix: '', start, count }).success
    ).toBe(false)
  })
  it('accepte une saisie correcte', () => {
    expect(
      addTablesFormSchema.safeParse({
        prefix: 'Table',
        start: '1',
        count: '50',
      }).success
    ).toBe(true)
  })
})
