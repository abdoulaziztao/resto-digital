import { type AddTablesFormValues, type RestaurantTable } from './schemas'

/** Contenu du QR code : l'adresse de la page client de cette table. */
export function tableQrUrl(baseUrl: string, qrToken: string): string {
  return `${baseUrl.replace(/\/+$/, '')}/t/${qrToken}`
}

/** "Terrasse 3" + start 3 + count 2 -> ["Terrasse 3", "Terrasse 4"] */
export function buildTableNumbers({
  prefix,
  start,
  count,
}: AddTablesFormValues): string[] {
  const first = Number(start)
  return Array.from({ length: Number(count) }, (_, index) =>
    `${prefix} ${first + index}`.trim()
  )
}

/** Premier numéro libre, d'après le plus grand nombre déjà utilisé en fin de nom. */
export function nextTableNumber(
  tables: Pick<RestaurantTable, 'number'>[]
): number {
  const highest = tables.reduce((max, { number }) => {
    const match = /(\d+)\s*$/.exec(number)
    return match ? Math.max(max, Number(match[1])) : max
  }, 0)
  return highest + 1
}

/** Noms déjà pris (sans tenir compte des majuscules ni des espaces autour). */
export function findDuplicates(
  wanted: string[],
  existing: Pick<RestaurantTable, 'number'>[]
): string[] {
  const taken = new Set(existing.map((t) => t.number.trim().toLowerCase()))
  return wanted.filter((name) => taken.has(name.trim().toLowerCase()))
}

/** Tri naturel : Table 2 avant Table 10. */
export function sortTables<T extends Pick<RestaurantTable, 'number'>>(
  tables: T[]
): T[] {
  return [...tables].sort((a, b) =>
    a.number.localeCompare(b.number, 'fr', {
      numeric: true,
      sensitivity: 'base',
    })
  )
}
