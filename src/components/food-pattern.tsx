import {
  Carrot,
  ChefHat,
  CookingPot,
  Croissant,
  Flower2,
  Leaf,
  Salad,
  Soup,
  Utensils,
  UtensilsCrossed,
  Wheat,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const ICONS: LucideIcon[] = [
  Utensils,
  Flower2,
  Soup,
  Leaf,
  UtensilsCrossed,
  Wheat,
  CookingPot,
  Carrot,
  ChefHat,
  Salad,
  Croissant,
]

const COLUMNS = 8
const ROWS = 12

// Disposition fixe : une icône sur deux, inclinée différemment, pour un rendu aéré et stable
const CELLS = Array.from({ length: COLUMNS * ROWS }, (_, index) => {
  const row = Math.floor(index / COLUMNS)
  const column = index % COLUMNS
  if ((row + column) % 2 !== 0) return null
  return {
    index,
    Icon: ICONS[(row * 3 + column) % ICONS.length],
    rotation: ((index * 37) % 50) - 25,
    accent: index % 7 === 0,
  }
})

interface FoodPatternProps {
  className?: string
  /** Couleur des icônes ; la couleur d'accent (safran) est ajoutée par-dessus. */
  iconClassName?: string
}

/** Décor : fourchettes, cuillères, fleurs et plats en motif léger, purement décoratif. */
export function FoodPattern({ className, iconClassName }: FoodPatternProps) {
  return (
    <div
      aria-hidden='true'
      className={cn(
        'pointer-events-none absolute inset-0 grid grid-cols-8 overflow-hidden',
        className
      )}
    >
      {CELLS.map((cell, position) =>
        cell ? (
          <span
            key={cell.index}
            className='flex aspect-square items-center justify-center'
          >
            <cell.Icon
              strokeWidth={1.25}
              className={cn(
                'size-2/5 min-w-8',
                cell.accent ? 'text-brand-saffron/45' : iconClassName
              )}
              style={{ transform: `rotate(${cell.rotation}deg)` }}
            />
          </span>
        ) : (
          <span key={`empty-${position}`} />
        )
      )}
    </div>
  )
}
