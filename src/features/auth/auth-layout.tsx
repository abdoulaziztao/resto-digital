import { type ComponentProps } from 'react'
import { APP_NAME } from '@/config/brand'
import { Bell, QrCode, Smartphone } from 'lucide-react'
import { Logo } from '@/assets/logo'
import { cn } from '@/lib/utils'
import { Card } from '@/components/ui/card'
import { FoodPattern } from '@/components/food-pattern'
import '@/features/landing/landing.css'

const HIGHLIGHTS = [
  { icon: QrCode, text: 'Un QR code par table, imprimé en un clic' },
  { icon: Bell, text: 'Les commandes arrivent en direct en cuisine' },
  { icon: Smartphone, text: 'Aucune application à installer pour tes clients' },
] as const

type AuthLayoutProps = {
  children: React.ReactNode
}

/**
 * Mise en page commune des écrans d'authentification :
 * panneau de présentation à gauche (écrans larges), formulaire à droite.
 */
export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className='landing grid min-h-svh lg:grid-cols-[1.05fr_1fr]'>
      <aside className='relative hidden flex-col justify-between overflow-hidden bg-(--ink) p-12 text-white lg:flex'>
        <FoodPattern iconClassName='text-white/12' />
        <div className='relative flex items-center gap-3'>
          <Logo className='bg-(--saffron) text-(--ink) shadow-none' />
          <span className='text-xl font-semibold'>{APP_NAME}</span>
        </div>

        <div className='relative max-w-md space-y-8'>
          <h2 className='font-display text-4xl leading-tight font-bold tracking-tight'>
            Tes clients scannent, commandent et suivent leur plat.
          </h2>
          <ul className='space-y-4'>
            {HIGHLIGHTS.map(({ icon: Icon, text }) => (
              <li key={text} className='flex items-center gap-3 text-white/90'>
                <span className='flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/12'>
                  <Icon className='size-4.5' />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p className='relative text-sm text-white/70'>
          © {new Date().getFullYear()} {APP_NAME}
        </p>
      </aside>

      <main className='relative flex items-center justify-center overflow-hidden px-4 py-10 sm:px-8'>
        <FoodPattern className='lg:hidden' iconClassName='text-(--leaf)/10' />
        <div className='relative w-full max-w-md space-y-6'>
          <div className='flex items-center justify-center gap-3 lg:hidden'>
            <Logo className='bg-(--ink) text-(--saffron) shadow-none' />
            <span className='font-display text-xl font-semibold'>
              {APP_NAME}
            </span>
          </div>
          {children}
        </div>
      </main>
    </div>
  )
}

/** Carte des formulaires d'auth : sobre sur grand écran, le fond est déjà structuré. */
export function AuthCard({ className, ...props }: ComponentProps<typeof Card>) {
  return (
    <Card
      className={cn(
        'w-full gap-5 py-8 lg:border-0 lg:bg-transparent lg:shadow-none',
        className
      )}
      {...props}
    />
  )
}
