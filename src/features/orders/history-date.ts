import { addDays, format, isAfter, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'

/** Le « jour » d'un restaurant est celui de Ouagadougou, quel que soit le fuseau de la tablette. */
const RESTAURANT_TIME_ZONE = 'Africa/Ouagadougou'
const DAY_FORMAT = 'yyyy-MM-dd'

/** Date du jour au format YYYY-MM-DD, telle que le backend la comprend. */
export function todayKey(now: Date = new Date()): string {
  // La locale « en-CA » écrit déjà les dates en AAAA-MM-JJ
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: RESTAURANT_TIME_ZONE,
  }).format(now)
}

export function shiftDay(day: string, delta: number): string {
  return format(addDays(parseISO(day), delta), DAY_FORMAT)
}

export function isFuture(day: string, now: Date = new Date()): boolean {
  return isAfter(parseISO(day), parseISO(todayKey(now)))
}

/** « Aujourd'hui », « Hier » ou « samedi 20 décembre ». */
export function dayLabel(day: string, now: Date = new Date()): string {
  const today = todayKey(now)
  if (day === today) return "Aujourd'hui"
  if (day === shiftDay(today, -1)) return 'Hier'
  return format(parseISO(day), 'EEEE d MMMM', { locale: fr })
}
