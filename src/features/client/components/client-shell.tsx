import { UtensilsCrossed } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FoodPattern } from '@/components/food-pattern'
import '../client-vitrine.css'

interface ClientShellProps {
  title: string
  /** Pastille à droite du logo : « Table 4 », « À emporter »… */
  subtitle?: string
  /** Phrase d'accueil sous le nom du restaurant. */
  intro?: string
  /** Bandeau réduit pour les pages secondaires (suivi de commande). */
  compact?: boolean
  children: React.ReactNode
}

/**
 * Cadre commun des pages client : bandeau vert au nom du restaurant, sur lequel
 * la feuille de contenu vient se poser. Pensé pour un téléphone, sans menu ni compte.
 */
export function ClientShell({
  title,
  subtitle,
  intro,
  compact,
  children,
}: ClientShellProps) {
  return (
    <div className='client-vitrine min-h-svh bg-brand-ink'>
      <header className='relative isolate overflow-hidden text-white'>
        <FoodPattern iconClassName='text-white/8' />
        <div
          className={cn(
            'relative mx-auto max-w-5xl px-5 sm:px-8',
            compact ? 'pt-5 pb-12' : 'pt-6 pb-14'
          )}
        >
          <div className='flex items-center justify-between gap-3'>
            <span className='flex size-10 items-center justify-center rounded-xl bg-brand-saffron text-brand-ink'>
              <UtensilsCrossed className='size-5' aria-hidden='true' />
            </span>
            {subtitle && (
              <span className='rounded-full bg-white/12 px-4 py-2 text-sm font-semibold'>
                {subtitle}
              </span>
            )}
          </div>
          <h1
            className={cn(
              'font-display leading-[1.05] font-bold text-balance',
              compact ? 'mt-4 text-2xl' : 'mt-7 text-4xl sm:text-5xl'
            )}
          >
            {title}
          </h1>
          {intro && (
            <p className='mt-3 max-w-md leading-relaxed text-white/75'>
              {intro}
            </p>
          )}
        </div>
      </header>
      <main className='relative mx-auto -mt-6 min-h-[60svh] max-w-5xl rounded-t-[2rem] bg-background px-4 pt-6 pb-40 sm:px-8'>
        {children}
      </main>
    </div>
  )
}
