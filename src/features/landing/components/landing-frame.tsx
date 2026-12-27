import '../landing.css'
import { LandingFooter } from './landing-footer'
import { LandingHeader } from './landing-header'

/** Cadre commun des pages publiques de présentation : en-tête, contenu, pied de page. */
export function LandingFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className='landing flex min-h-svh flex-col'>
      <LandingHeader />
      <main className='flex-1'>{children}</main>
      <LandingFooter />
    </div>
  )
}
