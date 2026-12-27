import {
  Carrot,
  Coffee,
  CookingPot,
  Croissant,
  Salad,
  Soup,
  Utensils,
  Wheat,
  type LucideIcon,
} from 'lucide-react'

interface DishVisual {
  Icon: LucideIcon
  /** Classes Tailwind du fond et de l'icône. */
  className: string
}

const VISUALS: DishVisual[] = [
  { Icon: Soup, className: 'bg-primary text-white' },
  { Icon: Salad, className: 'bg-brand-saffron text-brand-ink' },
  { Icon: CookingPot, className: 'bg-brand-ink text-brand-saffron' },
  { Icon: Wheat, className: 'bg-[#8fb59f] text-brand-ink' },
  { Icon: Coffee, className: 'bg-[#c8402a] text-white' },
  { Icon: Carrot, className: 'bg-[#f6d98a] text-[#7a4a00]' },
  { Icon: Croissant, className: 'bg-[#e1eadf] text-primary' },
  { Icon: Utensils, className: 'bg-[#2f7a5e] text-white' },
]

/**
 * Visuel de remplacement pour un plat sans photo : couleur et pictogramme
 * choisis d'après le nom, donc toujours les mêmes pour un même plat.
 */
export function dishVisual(name: string): DishVisual {
  let hash = 0
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return VISUALS[hash % VISUALS.length]
}
