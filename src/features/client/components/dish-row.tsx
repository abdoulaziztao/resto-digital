import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { formatXof } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { MAX_QUANTITY } from '../cart/cart-reducer'
import { dishVisual } from '../dish-visual'
import { type MenuDish } from '../schemas'

interface DishRowProps {
  dish: MenuDish
  quantity: number
  onAdd: () => void
  onChangeQuantity: (quantity: number) => void
}

/** Carte d'un plat : photo (ou visuel de remplacement), prix, puis « Ajouter » ou quantité. */
export function DishRow({
  dish,
  quantity,
  onAdd,
  onChangeQuantity,
}: DishRowProps) {
  const { Icon, className: visualClass } = dishVisual(dish.name)
  // Photo introuvable ou illisible : on retombe sur le visuel de remplacement
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <li
      data-testid={`dish-${dish.name}`}
      className={cn(
        'flex flex-col overflow-hidden rounded-2xl border bg-card transition-shadow',
        quantity > 0
          ? 'border-primary shadow-md ring-1 ring-primary'
          : 'shadow-xs'
      )}
    >
      <div className='relative aspect-[4/3] overflow-hidden'>
        {dish.imageUrl && !imageFailed ? (
          <img
            src={dish.imageUrl}
            alt=''
            loading='lazy'
            onError={() => setImageFailed(true)}
            className='size-full object-cover'
          />
        ) : (
          <div
            className={cn(
              'flex size-full items-center justify-center',
              visualClass
            )}
          >
            <Icon
              className='size-12 opacity-90'
              strokeWidth={1.4}
              aria-hidden='true'
            />
          </div>
        )}
        {quantity > 0 && (
          <span className='absolute start-2 top-2 flex min-w-8 items-center justify-center rounded-full bg-brand-saffron px-2 py-1 font-display text-sm font-bold text-brand-ink shadow'>
            ×{quantity}
          </span>
        )}
      </div>

      <div className='flex flex-1 flex-col gap-1 p-3'>
        <p className='font-display text-base leading-snug font-bold'>
          {dish.name}
        </p>
        {dish.description && (
          <p className='line-clamp-2 text-xs leading-relaxed text-muted-foreground'>
            {dish.description}
          </p>
        )}
        <p className='mt-auto pt-2 font-display text-lg font-bold text-primary tabular-nums'>
          {formatXof(dish.price)}
        </p>

        {quantity === 0 ? (
          <Button
            className='mt-1 h-11 rounded-xl text-base font-semibold'
            onClick={onAdd}
            aria-label={`Ajouter ${dish.name}`}
          >
            <Plus aria-hidden='true' /> Ajouter
          </Button>
        ) : (
          <div className='mt-1 flex items-center justify-between rounded-xl bg-secondary p-1'>
            <Button
              size='icon'
              variant='ghost'
              className='size-10 rounded-lg bg-card shadow-xs'
              aria-label={`Retirer un ${dish.name}`}
              onClick={() => onChangeQuantity(quantity - 1)}
            >
              <Minus />
            </Button>
            <span
              className='font-display text-lg font-bold tabular-nums'
              aria-live='polite'
            >
              {quantity}
            </span>
            <Button
              size='icon'
              className='size-10 rounded-lg bg-brand-saffron text-brand-ink hover:bg-brand-saffron/85'
              aria-label={`Ajouter un ${dish.name}`}
              disabled={quantity >= MAX_QUANTITY}
              onClick={() => onChangeQuantity(quantity + 1)}
            >
              <Plus />
            </Button>
          </div>
        )}
      </div>
    </li>
  )
}

/** Sélecteur de quantité compact (panier, démonstration de la vitrine). */
export function QuantityStepper({
  name,
  quantity,
  onChange,
}: {
  name: string
  quantity: number
  onChange: (quantity: number) => void
}) {
  return (
    <div className='flex items-center gap-1'>
      <Button
        size='icon'
        variant='outline'
        className='size-11 rounded-full border-foreground/10 bg-card'
        aria-label={`Retirer un ${name}`}
        onClick={() => onChange(quantity - 1)}
      >
        <Minus />
      </Button>
      <span
        className='w-6 text-center text-sm font-semibold tabular-nums'
        aria-live='polite'
      >
        {quantity}
      </span>
      <Button
        size='icon'
        variant='outline'
        className='size-11 rounded-full border-foreground/10 bg-card'
        aria-label={`Ajouter un ${name}`}
        disabled={quantity >= MAX_QUANTITY}
        onClick={() => onChange(quantity + 1)}
      >
        <Plus />
      </Button>
    </div>
  )
}
