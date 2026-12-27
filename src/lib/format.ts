import { format, formatDistanceStrict, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'

const numberFormat = new Intl.NumberFormat('fr-FR')

/** 12500 -> "12 500 FCFA" (le franc CFA n'a pas de centimes). */
export function formatXof(amount: number): string {
  // Les espaces insécables de Intl sont remplacés par des espaces normaux : plus simple à tester et à copier
  return `${numberFormat.format(amount).replace(/[\u202f\u00a0]/g, ' ')} FCFA`
}

/** "2026-12-20T04:00:00Z" -> "il y a 3 minutes" (par rapport à `now`, passé en paramètre pour rester testable). */
export function timeAgo(isoDate: string, now: Date = new Date()): string {
  return formatDistanceStrict(parseISO(isoDate), now, {
    addSuffix: true,
    locale: fr,
  })
}

/** "2026-12-20T04:00:00Z" -> "20 décembre 2026" */
export function formatDate(isoDate: string): string {
  return format(parseISO(isoDate), 'd MMMM yyyy', { locale: fr })
}
