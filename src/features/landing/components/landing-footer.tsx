import { Link } from '@tanstack/react-router'
import { APP_NAME } from '@/config/brand'
import { env } from '@/config/env'
import { whatsappUrl } from '@/features/subscription/domain'

export function LandingFooter() {
  const whatsapp = whatsappUrl(
    env.support.whatsapp,
    'Bonjour, j’ai une question sur Resto Digital.'
  )

  return (
    <footer className='border-t border-(--rule)'>
      <div className='mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between'>
        <div>
          <p className='font-display text-lg font-semibold'>{APP_NAME}</p>
          <p className='text-sm text-(--ash)'>
            © {new Date().getFullYear()} {APP_NAME}
          </p>
        </div>
        <ul className='flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium'>
          <li>
            <Link to='/sign-in' className='hover:underline'>
              Se connecter
            </Link>
          </li>
          <li>
            <Link to='/sign-up' className='hover:underline'>
              Créer mon restaurant
            </Link>
          </li>
          {whatsapp && (
            <li>
              <a
                href={whatsapp}
                target='_blank'
                rel='noreferrer'
                className='hover:underline'
              >
                Nous écrire sur WhatsApp
              </a>
            </li>
          )}
          {env.support.email && (
            <li>
              <a
                href={`mailto:${env.support.email}`}
                className='hover:underline'
              >
                {env.support.email}
              </a>
            </li>
          )}
        </ul>
      </div>
    </footer>
  )
}
