import { useEffect, useRef } from 'react'
import { UtensilsCrossed } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useCart } from '../cart/use-cart'
import { type Menu } from '../schemas'
import { useActiveSection } from '../use-active-section'
import { DishRow } from './dish-row'

export function MenuList({ menu }: { menu: Menu }) {
  const cart = useCart()
  const categories = menu.categories.filter(
    (category) => category.dish.length > 0
  )
  const sectionIds = categories.map((category) => `cat-${category.id}`)
  const activeId = useActiveSection(sectionIds)
  const chipRefs = useRef(new Map<string, HTMLAnchorElement>())

  // La pastille de la catégorie active reste visible dans la barre qui défile
  useEffect(() => {
    if (activeId)
      chipRefs.current
        .get(activeId)
        ?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [activeId])

  if (categories.length === 0) {
    return (
      <section className='px-6 py-16 text-center'>
        <span className='mx-auto flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary'>
          <UtensilsCrossed className='size-6' aria-hidden='true' />
        </span>
        <h2 className='mt-5 font-display text-xl font-bold'>
          La carte se prépare
        </h2>
        <p className='mt-2 text-sm text-muted-foreground'>
          Le menu n’est pas encore disponible. Revenez bientôt.
        </p>
      </section>
    )
  }

  return (
    <div className='space-y-8'>
      {categories.length > 1 && (
        <nav
          aria-label='Catégories'
          className='sticky top-0 z-10 -mx-4 flex gap-2 overflow-x-auto bg-background/95 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8'
        >
          {categories.map((category) => {
            const id = `cat-${category.id}`
            return (
              <a
                key={category.id}
                href={`#${id}`}
                ref={(element) => {
                  if (element) chipRefs.current.set(id, element)
                  else chipRefs.current.delete(id)
                }}
                aria-current={activeId === id ? 'true' : undefined}
                className={cn(
                  'shrink-0 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors',
                  activeId === id
                    ? 'bg-brand-ink text-white'
                    : 'border bg-card text-foreground'
                )}
              >
                {category.name}
              </a>
            )
          })}
        </nav>
      )}

      {categories.map((category) => (
        <section
          key={category.id}
          id={`cat-${category.id}`}
          className='scroll-mt-20'
        >
          <h2 className='font-display text-2xl font-bold tracking-tight'>
            {category.name}
          </h2>
          {category.description && (
            <p className='mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground'>
              {category.description}
            </p>
          )}
          <ul className='mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4'>
            {category.dish.map((dish) => (
              <DishRow
                key={dish.id}
                dish={dish}
                quantity={cart.quantityOf(dish.id)}
                onAdd={() => cart.add(dish)}
                onChangeQuantity={(quantity) =>
                  cart.setQuantity(dish.id, quantity)
                }
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
