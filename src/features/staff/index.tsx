import { useState } from 'react'
import { UserPlus, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { useMe } from '@/features/auth/queries'
import { AddStaffDialog } from './components/add-staff-dialog'
import { MemberRow } from './components/member-row'
import { useStaff, useStaffMutations } from './hooks'

export function StaffPage() {
  const me = useMe()
  const { data: members = [], isLoading } = useStaff()
  const { setActive } = useStaffMutations()
  const [adding, setAdding] = useState(false)

  const hasStaff = members.some((member) => member.role === 'STAFF')

  return (
    <>
      <PageHeader
        title='Équipe'
        description='Les employés qui peuvent se connecter pour suivre et traiter les commandes.'
        actions={
          <Button size='lg' onClick={() => setAdding(true)}>
            <UserPlus /> Ajouter un employé
          </Button>
        }
      />
      <Main>
        {isLoading ? (
          <div className='space-y-3'>
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className='h-16 rounded-xl' />
            ))}
          </div>
        ) : (
          <div className='space-y-3'>
            {members.map((member) => (
              <MemberRow
                key={member.id}
                member={member}
                currentUserId={me.id}
                busy={setActive.isPending}
                onToggleActive={(m, active) =>
                  setActive.mutate({ id: m.id, active })
                }
              />
            ))}
            {!hasStaff && (
              <div className='flex flex-col items-center gap-3 rounded-xl border border-dashed p-8 text-center'>
                <Users className='size-8 text-muted-foreground' />
                <p className='mx-auto max-w-sm text-sm text-muted-foreground'>
                  Tu travailles seul pour l’instant. Ajoute un employé pour
                  qu’il reçoive les commandes sur son propre appareil.
                </p>
              </div>
            )}
          </div>
        )}
      </Main>

      <AddStaffDialog open={adding} onOpenChange={setAdding} />
    </>
  )
}
