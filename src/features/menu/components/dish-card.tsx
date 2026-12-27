import { ImageOff, Pencil, Trash2 } from 'lucide-react'
import { formatXof } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { type Dish } from '../schemas'

interface DishCardProps {
  dish: Dish
  busy: boolean
  onToggleAvailable: (dish: Dish, available: boolean) => void
  onEdit: (dish: Dish) => void
  onDelete: (dish: Dish) => void
}

export function DishCard({
  dish,
  busy,
  onToggleAvailable,
  onEdit,
  onDelete,
}: DishCardProps) {
  return (
    <Card className='flex-row gap-3 p-3' data-testid={`dish-${dish.name}`}>
      {dish.imageUrl ? (
        <img
          src={dish.imageUrl}
          alt=''
          className={cn(
            'size-20 shrink-0 rounded-lg object-cover',
            !dish.available && 'opacity-50'
          )}
        />
      ) : (
        <div className='flex size-20 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground'>
          <ImageOff className='size-6' />
        </div>
      )}

      <div className='flex min-w-0 flex-1 flex-col justify-between gap-2'>
        <div className={cn('min-w-0', !dish.available && 'opacity-60')}>
          <p className='truncate font-medium'>{dish.name}</p>
          {dish.description && (
            <p className='line-clamp-1 text-xs text-muted-foreground'>
              {dish.description}
            </p>
          )}
          <p className='mt-0.5 text-sm font-semibold'>
            {formatXof(dish.price)}
          </p>
        </div>

        <div className='flex items-center justify-between gap-2'>
          <label className='flex items-center gap-2 text-xs'>
            <Switch
              checked={dish.available}
              disabled={busy}
              onCheckedChange={(checked) => onToggleAvailable(dish, checked)}
              aria-label={`${dish.name} disponible`}
            />
            {dish.available ? (
              'Disponible'
            ) : (
              <Badge variant='secondary'>Épuisé</Badge>
            )}
          </label>
          <div className='flex gap-1'>
            <Button
              size='icon'
              variant='ghost'
              className='size-8'
              aria-label={`Modifier ${dish.name}`}
              onClick={() => onEdit(dish)}
            >
              <Pencil />
            </Button>
            <Button
              size='icon'
              variant='ghost'
              className='size-8 text-muted-foreground hover:text-destructive'
              aria-label={`Supprimer ${dish.name}`}
              onClick={() => onDelete(dish)}
            >
              <Trash2 />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  )
}
