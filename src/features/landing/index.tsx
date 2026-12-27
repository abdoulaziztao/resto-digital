import { Benefits } from './components/benefits'
import { Faq } from './components/faq'
import { FinalCta } from './components/final-cta'
import { Hero } from './components/hero'
import { HowItWorks } from './components/how-it-works'
import { LandingFrame } from './components/landing-frame'
import { Pricing } from './components/pricing'

export { LandingFrame }

export function LandingPage() {
  return (
    <LandingFrame>
      <Hero />
      <HowItWorks />
      <Benefits />
      <Pricing />
      <Faq />
      <FinalCta />
    </LandingFrame>
  )
}
