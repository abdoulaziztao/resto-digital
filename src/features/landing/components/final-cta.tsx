import { Link } from '@tanstack/react-router'
import { PRIMARY_BUTTON } from './button-styles'

export function FinalCta() {
  return (
    <section className='mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-20'>
      <div className='rounded-2xl bg-(--ink) px-6 py-12 text-white sm:px-12'>
        <h2 className='max-w-lg font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl'>
          Ton premier QR code peut être sur une table cette semaine
        </h2>
        <p className='mt-4 max-w-lg text-lg text-white/75'>
          Crée ton compte, ajoute ton menu, imprime tes QR codes. Les 30
          premiers jours sont gratuits.
        </p>
        <Link to='/sign-up' className={`${PRIMARY_BUTTON} mt-8`}>
          Créer mon restaurant
        </Link>
      </div>
    </section>
  )
}
