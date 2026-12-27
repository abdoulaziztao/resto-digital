import { Link } from '@tanstack/react-router'
import { APP_NAME } from '@/config/brand'
import { HOME_PATH } from '@/config/routes'
import { Logo } from '@/assets/logo'
import { hasSession } from '@/features/auth/session'
import { NAV_LINKS } from '../content'
import { PRIMARY_BUTTON } from './button-styles'

export function LandingHeader() {
  const connected = hasSession()

  return (
    <header className='border-b border-(--rule)'>
      <div className='mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8'>
        <Link to='/' className='flex items-center gap-2.5'>
          <Logo className='bg-(--ink) text-(--saffron) shadow-none' />
          <span className='font-display text-lg font-semibold'>{APP_NAME}</span>
        </Link>

        <nav
          aria-label='Sections'
          className='hidden items-center gap-6 lg:flex'
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className='text-sm font-medium text-(--ash) hover:text-(--ink)'
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className='flex items-center gap-3'>
          {connected ? (
            <Link
              to={HOME_PATH}
              className='rounded-lg bg-(--ink) px-4 py-2.5 text-sm font-semibold text-white hover:bg-(--leaf)'
            >
              Mon tableau de bord
            </Link>
          ) : (
            <>
              <Link
                to='/sign-in'
                className='hidden text-sm font-semibold hover:underline sm:inline'
              >
                Se connecter
              </Link>
              <Link
                to='/sign-up'
                className={`${PRIMARY_BUTTON} px-4! py-2.5! text-sm!`}
              >
                Créer mon restaurant
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
