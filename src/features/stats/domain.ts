import { type StatsPeriod } from './schemas'

export const PERIODS: { value: StatsPeriod; label: string; versus: string }[] =
  [
    { value: 'day', label: "Aujourd'hui", versus: 'hier' },
    { value: 'week', label: 'Semaine', versus: 'la semaine dernière' },
    { value: 'month', label: 'Mois', versus: 'le mois dernier' },
  ]

export const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

export type TrendTone = 'up' | 'down' | 'flat' | 'none'

/** 12.4 -> « +12,4 % » ; null (rien à comparer) -> aucun libellé. */
export function describeTrend(percent: number | null): {
  label: string
  tone: TrendTone
} {
  if (percent === null) return { label: '', tone: 'none' }
  if (percent === 0) return { label: '0 %', tone: 'flat' }
  const text = `${Math.abs(percent).toString().replace('.', ',')} %`
  return percent > 0
    ? { label: `+${text}`, tone: 'up' }
    : { label: `−${text}`, tone: 'down' }
}

const MIN_HOUR = 8
const MAX_HOUR = 21

/** Plage d'heures affichée : au moins 8 h – 21 h, élargie si des commandes tombent en dehors. */
export function visibleHours(byHour: number[]): number[] {
  const active = byHour.flatMap((count, hour) => (count > 0 ? [hour] : []))
  const first = Math.min(MIN_HOUR, ...active)
  const last = Math.max(MAX_HOUR, ...active)
  return Array.from({ length: last - first + 1 }, (_, i) => first + i)
}

/** 12.4 -> « 12 min » ; 75 -> « 1 h 15 » ; null -> « — ». */
export function formatDuration(minutes: number | null): string {
  if (minutes === null) return '—'
  const rounded = Math.round(minutes)
  if (rounded < 60) return `${rounded} min`
  const hours = Math.floor(rounded / 60)
  const rest = rounded % 60
  return rest === 0
    ? `${hours} h`
    : `${hours} h ${String(rest).padStart(2, '0')}`
}

/** Part de `value` dans `total`, en % entier (0 si total nul). */
export function share(value: number, total: number): number {
  return total === 0 ? 0 : Math.round((value / total) * 100)
}
