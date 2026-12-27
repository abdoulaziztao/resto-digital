import { type StaffMember } from './schemas'

export const ROLE_LABELS: Record<StaffMember['role'], string> = {
  SUPER_ADMIN: 'Plateforme',
  ADMIN: 'Propriétaire',
  STAFF: 'Employé',
}

/** Seuls les employés se (dés)activent, jamais soi-même (règles du backend). */
export function canToggleActive(
  member: StaffMember,
  currentUserId: string
): boolean {
  return member.role === 'STAFF' && member.id !== currentUserId
}

/** Propriétaires d'abord, puis employés par date d'arrivée. */
export function sortMembers(members: StaffMember[]): StaffMember[] {
  const rank = (m: StaffMember) => (m.role === 'STAFF' ? 1 : 0)
  return [...members].sort(
    (a, b) => rank(a) - rank(b) || a.createdAt.localeCompare(b.createdAt)
  )
}

/** « AT » à partir de « Awa Traoré » : pour l'avatar. */
export function initials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || '?'
  )
}
