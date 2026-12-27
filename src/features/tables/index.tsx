import { useEffect, useState } from 'react'
import { env } from '@/config/env'
import { Plus, Printer, QrCode } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { LocalAddressWarning } from '@/components/local-address-warning'
import { useMe } from '@/features/auth/queries'
import { AddTablesDialog } from './components/add-tables-dialog'
import { PrintSheet } from './components/print-sheet'
import { TableCard } from './components/table-card'
import { useTableMutations, useTables } from './hooks'
import { tableQrUrl } from './mappers'
import { type RestaurantTable } from './schemas'

type Dialog =
  | { kind: 'add' }
  | { kind: 'regenerate'; table: RestaurantTable }
  | { kind: 'delete'; table: RestaurantTable }
  | null

export function TablesPage() {
  const me = useMe()
  const { data: tables = [], isLoading } = useTables()
  const mutations = useTableMutations()
  const [dialog, setDialog] = useState<Dialog>(null)
  const [toPrint, setToPrint] = useState<RestaurantTable[]>([])

  const baseUrl = env.publicUrl ?? window.location.origin
  const close = () => setDialog(null)

  // Lance l'impression une fois la planche affichée, puis la retire
  useEffect(() => {
    if (toPrint.length === 0) return
    const clear = () => setToPrint([])
    window.addEventListener('afterprint', clear, { once: true })
    // petit délai : laisse le temps aux images des QR codes de se générer
    const timer = setTimeout(() => window.print(), 400)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('afterprint', clear)
    }
  }, [toPrint])

  return (
    <>
      <PageHeader
        title='Tables'
        description='Un QR code par table : tes clients le scannent pour commander.'
        actions={
          <>
            {tables.length > 0 && (
              <Button
                size='lg'
                variant='outline'
                onClick={() => setToPrint(tables)}
              >
                <Printer /> Tout imprimer
              </Button>
            )}
            <Button size='lg' onClick={() => setDialog({ kind: 'add' })}>
              <Plus /> Ajouter des tables
            </Button>
          </>
        }
      />
      <Main>
        <LocalAddressWarning baseUrl={baseUrl} />

        {isLoading ? (
          <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className='h-52 rounded-xl' />
            ))}
          </div>
        ) : tables.length === 0 ? (
          <div className='flex flex-col items-center gap-3 rounded-xl border border-dashed p-10 text-center'>
            <QrCode className='size-8 text-muted-foreground' />
            <div>
              <p className='font-medium'>Aucune table pour le moment</p>
              <p className='mx-auto max-w-sm text-sm text-muted-foreground'>
                Ajoute tes tables : chacune aura son QR code à imprimer et à
                poser dessus.
              </p>
            </div>
            <Button onClick={() => setDialog({ kind: 'add' })}>
              <Plus /> Ajouter mes tables
            </Button>
          </div>
        ) : (
          <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
            {tables.map((table) => (
              <TableCard
                key={table.id}
                table={table}
                qrUrl={tableQrUrl(baseUrl, table.qrToken)}
                onPrint={(t) => setToPrint([t])}
                onToggleActive={(t, active) =>
                  mutations.setActive.mutate({ id: t.id, active })
                }
                onRegenerate={(t) =>
                  setDialog({ kind: 'regenerate', table: t })
                }
                onDelete={(t) => setDialog({ kind: 'delete', table: t })}
              />
            ))}
          </div>
        )}
      </Main>

      {toPrint.length > 0 && (
        <PrintSheet
          restaurantName={me.restaurant?.name ?? ''}
          tables={toPrint}
        />
      )}

      {dialog?.kind === 'add' && (
        <AddTablesDialog
          open
          onOpenChange={(open) => !open && close()}
          existing={tables}
        />
      )}
      {dialog?.kind === 'regenerate' && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && close()}
          title={`Nouveau QR code pour « ${dialog.table.number} » ?`}
          desc='L’ancien QR code ne fonctionnera plus : il faudra imprimer et remplacer celui de cette table.'
          confirmText='Créer un nouveau QR code'
          cancelBtnText='Annuler'
          destructive
          handleConfirm={() => {
            mutations.regenerateQr.mutate(dialog.table.id)
            close()
          }}
        />
      )}
      {dialog?.kind === 'delete' && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && close()}
          title={`Supprimer « ${dialog.table.number} » ?`}
          desc='Son QR code ne fonctionnera plus. Si la table a déjà reçu des commandes, désactive-la plutôt.'
          confirmText='Supprimer'
          cancelBtnText='Annuler'
          destructive
          handleConfirm={() => {
            mutations.remove.mutate(dialog.table.id)
            close()
          }}
        />
      )}
    </>
  )
}
