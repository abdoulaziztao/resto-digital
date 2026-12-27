import { Link } from '@tanstack/react-router'
import { PRIMARY_BUTTON } from './button-styles'
import { HeroDemo } from './hero-demo'

export function Hero() {
  return (
    <section className='mx-auto grid w-full max-w-6xl items-center gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_1.1fr] lg:py-20'>
      <div>
        <h1 className='font-display text-4xl leading-[1.1] font-bold tracking-tight text-balance sm:text-5xl'>
          Tes clients commandent depuis leur table, ta cuisine le sait tout de
          suite.
        </h1>
        <p className='mt-5 max-w-xl text-lg leading-relaxed text-(--ash)'>
          Imprime un QR code par table. Tes clients scannent, choisissent leurs
          plats et suivent leur commande, sans application ni compte. Toi, tu
          reçois tout sur un seul écran.
        </p>
        <div className='mt-8 flex flex-wrap items-center gap-x-5 gap-y-3'>
          <Link to='/sign-up' className={PRIMARY_BUTTON}>
            Créer mon restaurant
          </Link>
          <p className='text-sm text-(--ash)'>
            30 jours d’essai gratuit, sans carte bancaire.
          </p>
        </div>
      </div>
      <HeroDemo />
    </section>
  )
}
