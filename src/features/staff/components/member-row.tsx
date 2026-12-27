import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { canToggleActive, initials, ROLE_LABELS } from '../domain'
import { type StaffMember } from '../schemas'

interface MemberRowProps {
  member: StaffMember
  currentUserId: string
  busy: boolean
  onToggleActive: (member: StaffMember, active: boolean) => void
}

export function MemberRow({
  member,
  currentUserId,
  busy,
  onToggleActive,
}: MemberRowProps) {
  const toggleable = canToggleActive(member, currentUserId)

  return (
    <Card
      className='flex-row items-center gap-3 p-3'
      data-testid={`member-${member.email}`}
    >
      <Avatar className='size-10'>
        <AvatarFallback>{initials(member.name)}</AvatarFallback>
      </Avatar>
      <div className='min-w-0 flex-1'>
        <p className='flex items-center gap-2'>
          <span className='truncate font-medium'>{member.name}</span>
          {member.id === currentUserId && <Badge variant='outline'>Toi</Badge>}
        </p>
        <p className='truncate text-sm text-muted-foreground'>{member.email}</p>
      </div>
      <Badge variant={member.role === 'STAFF' ? 'secondary' : 'default'}>
        {ROLE_LABELS[member.role]}
      </Badge>
      {toggleable ? (
        <label className='flex items-center gap-2 text-sm'>
          <Switch
            checked={member.active}
            disabled={busy}
            onCheckedChange={(checked) => onToggleActive(member, checked)}
            aria-label={`Accès de ${member.name}`}
          />
          <span className='hidden w-16 sm:inline'>
            {member.active ? 'Actif' : 'Désactivé'}
          </span>
        </label>
      ) : null}
    </Card>
  )
}
