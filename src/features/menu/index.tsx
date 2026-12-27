import { useState } from 'react'
import { Pencil, Plus, Trash2, UtensilsCrossed } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { CategoryDialog } from './components/category-dialog'
import { DishCard } from './components/dish-card'
import { DishDialog } from './components/dish-dialog'
import {
  useCategories,
  useCategoryMutations,
  useDishMutations,
  useDishes,
} from './hooks'
import { nextDisplayOrder } from './mappers'
import { type Category, type Dish } from './schemas'

type Dialog =
  | { kind: 'category'; category?: Category }
  | { kind: 'dish'; dish?: Dish }
  | { kind: 'delete-category' }
  | { kind: 'delete-dish'; dish: Dish }
  | null

export function MenuPage() {
  const { data: categories = [], isLoading } = useCategories()
  const [selectedId, setSelectedId] = useState<string>()
  const [dialog, setDialog] = useState<Dialog>(null)

  // Si la catégorie choisie a disparu (supprimée), on retombe sur la première
  const selected = categories.find((c) => c.id === selectedId) ?? categories[0]
  const { data: dishes = [], isLoading: dishesLoading } = useDishes(
    selected?.id
  )

  const categoryMutations = useCategoryMutations()
  const dishMutations = useDishMutations(selected?.id)
  const close = () => setDialog(null)

  return (
    <>
      <PageHeader
        title='Menu'
        description='Ce que tes clients voient en scannant le QR code.'
        actions={
          <Button size='lg' onClick={() => setDialog({ kind: 'category' })}>
            <Plus /> Catégorie
          </Button>
        }
      />
      <Main>
        {isLoading ? (
          <Skeleton className='h-10 w-full rounded-lg' />
        ) : categories.length === 0 ? (
          <EmptyState
            title='Ton menu est vide'
            text='Commence par créer une catégorie, par exemple « Plats » ou « Boissons », puis ajoute tes plats dedans.'
            action={
              <Button onClick={() => setDialog({ kind: 'category' })}>
                <Plus /> Créer ma première catégorie
              </Button>
            }
          />
        ) : (
          <>
            <nav
              aria-label='Catégories'
              className='-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 lg:mx-0 lg:flex-wrap lg:px-0'
            >
              {categories.map((category) => (
                <button
                  key={category.id}
                  type='button'
                  aria-current={category.id === selected?.id}
                  onClick={() => setSelectedId(category.id)}
                  className={cn(
                    'shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors',
                    category.id === selected?.id
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'hover:bg-muted'
                  )}
                >
                  {category.name}
                </button>
              ))}
            </nav>

            {selected && (
              <section aria-label={selected.name} className='mt-4 space-y-4'>
                <div className='flex flex-wrap items-center justify-between gap-2'>
                  <div>
                    <h2 className='text-lg font-semibold'>{selected.name}</h2>
                    {selected.description && (
                      <p className='text-sm text-muted-foreground'>
                        {selected.description}
                      </p>
                    )}
                  </div>
                  <div className='flex flex-wrap gap-2'>
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={() =>
                        setDialog({ kind: 'category', category: selected })
                      }
                    >
                      <Pencil /> Modifier
                    </Button>
                    <Button
                      variant='outline'
                      size='sm'
                      className='text-destructive'
                      onClick={() => setDialog({ kind: 'delete-category' })}
                    >
                      <Trash2 /> Supprimer
                    </Button>
                    <Button
                      size='sm'
                      onClick={() => setDialog({ kind: 'dish' })}
                    >
                      <Plus /> Plat
                    </Button>
                  </div>
                </div>

                {dishesLoading ? (
                  <Skeleton className='h-28 w-full rounded-xl' />
                ) : dishes.length === 0 ? (
                  <EmptyState
                    title='Aucun plat dans cette catégorie'
                    text='Ajoute ton premier plat avec son prix et, si tu veux, une photo.'
                    action={
                      <Button onClick={() => setDialog({ kind: 'dish' })}>
                        <Plus /> Ajouter un plat
                      </Button>
                    }
                  />
                ) : (
                  <div className='grid gap-3 md:grid-cols-2 xl:grid-cols-3'>
                    {dishes.map((dish) => (
                      <DishCard
                        key={dish.id}
                        dish={dish}
                        busy={
                          dishMutations.setAvailable.isPending &&
                          dishMutations.setAvailable.variables?.id === dish.id
                        }
                        onToggleAvailable={(d, available) =>
                          dishMutations.setAvailable.mutate({
                            id: d.id,
                            available,
                          })
                        }
                        onEdit={(d) => setDialog({ kind: 'dish', dish: d })}
                        onDelete={(d) =>
                          setDialog({ kind: 'delete-dish', dish: d })
                        }
                      />
                    ))}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </Main>

      {/* `key` : le formulaire repart de zéro à chaque ouverture */}
      {dialog?.kind === 'category' && (
        <CategoryDialog
          key={dialog.category?.id ?? 'new-category'}
          open
          onOpenChange={(open) => !open && close()}
          category={dialog.category}
          nextOrder={nextDisplayOrder(categories)}
          onSaved={(saved) => setSelectedId(saved.id)}
        />
      )}
      {dialog?.kind === 'dish' && selected && (
        <DishDialog
          key={dialog.dish?.id ?? 'new-dish'}
          open
          onOpenChange={(open) => !open && close()}
          categoryId={selected.id}
          dish={dialog.dish}
          nextOrder={nextDisplayOrder(dishes)}
        />
      )}
      {dialog?.kind === 'delete-category' && selected && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && close()}
          title={`Supprimer « ${selected.name} » ?`}
          desc='Cette catégorie et ses plats disparaîtront du menu de tes clients.'
          confirmText='Supprimer'
          cancelBtnText='Annuler'
          destructive
          handleConfirm={() => {
            categoryMutations.archive.mutate(selected.id)
            close()
          }}
        />
      )}
      {dialog?.kind === 'delete-dish' && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && close()}
          title={`Supprimer « ${dialog.dish.name} » ?`}
          desc='Ce plat disparaîtra du menu de tes clients. Les commandes déjà passées ne changent pas.'
          confirmText='Supprimer'
          cancelBtnText='Annuler'
          destructive
          handleConfirm={() => {
            dishMutations.archive.mutate(dialog.dish.id)
            close()
          }}
        />
      )}
    </>
  )
}

function EmptyState({
  title,
  text,
  action,
}: {
  title: string
  text: string
  action: React.ReactNode
}) {
  return (
    <div className='flex flex-col items-center gap-3 rounded-xl border border-dashed p-10 text-center'>
      <UtensilsCrossed className='size-8 text-muted-foreground' />
      <div>
        <p className='font-medium'>{title}</p>
        <p className='mx-auto max-w-sm text-sm text-muted-foreground'>{text}</p>
      </div>
      {action}
    </div>
  )
}
