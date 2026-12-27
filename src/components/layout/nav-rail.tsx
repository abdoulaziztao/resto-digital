import { Link } from '@tanstack/react-router'
import { HOME_PATH } from '@/config/routes'
import { Logo } from '@/assets/logo'
import { useNavItems } from './use-nav-items'

const ITEM =
  'flex flex-col items-center gap-1 rounded-2xl text-white/70 transition-colors hover:text-white data-[status=active]:bg-white/12 data-[status=active]:text-brand-saffron'

/** Navigation tablette et ordinateur : grosses icônes avec libellé, faciles à toucher. */
export function NavRail() {
  const items = useNavItems()

  return (
    <aside className='fixed inset-y-0 start-0 z-30 hidden w-24 flex-col items-center gap-3 bg-brand-ink py-5 md:flex'>
      <Link to={HOME_PATH} aria-label='Accueil'>
        <Logo className='size-12 bg-brand-saffron text-brand-ink shadow-none' />
      </Link>
      <nav
        aria-label='Navigation principale'
        className='mt-3 flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto'
      >
        {items.map(({ title, url, icon: Icon }) => (
          <Link key={url} to={url} className={`${ITEM} w-20 px-1 py-3`}>
            {Icon && <Icon className='size-6' aria-hidden='true' />}
            <span className='text-xs font-medium'>{title}</span>
          </Link>
        ))}
      </nav>
    </aside>
  )
}

/** Navigation mobile : barre fixée en bas de l'écran, à portée du pouce. */
export function BottomNav() {
  const items = useNavItems()

  return (
    <nav
      aria-label='Navigation principale'
      className='fixed inset-x-0 bottom-0 z-30 flex h-16 bg-brand-ink pb-[env(safe-area-inset-bottom)] md:hidden'
    >
      {items.map(({ title, url, icon: Icon }) => (
        <Link key={url} to={url} className={`${ITEM} flex-1 justify-center`}>
          {Icon && <Icon className='size-5' aria-hidden='true' />}
          <span className='text-[11px] font-medium'>{title}</span>
        </Link>
      ))}
    </nav>
  )
}
