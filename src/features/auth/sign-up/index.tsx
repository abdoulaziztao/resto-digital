import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Check, MailCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { LandingFrame } from '@/features/landing'
import { AuthNotice } from '../components/auth-notice'
import { ResendVerification } from '../components/resend-verification'
import { SignUpForm } from './components/sign-up-form'

const INCLUDED = [
  'Un QR code par table, prêt à imprimer',
  'Un lien et un QR code pour les commandes à emporter',
  'Les commandes en direct sur ton écran, avec un signal sonore',
  'Des accès pour toute ton équipe',
  'Rien à installer pour tes clients',
] as const

export function SignUp() {
  // Renseigné quand le compte est créé mais que l'email reste à confirmer
  const [pendingEmail, setPendingEmail] = useState<string | null>(null)

  return (
    <LandingFrame>
      <div className='mx-auto grid w-full max-w-6xl gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1fr_30rem] lg:gap-16 lg:py-16'>
        <div className='lg:pt-4'>
          <h1 className='font-display text-4xl leading-[1.1] font-bold tracking-tight text-balance sm:text-5xl'>
            Crée ton restaurant et teste 30 jours gratuitement
          </h1>
          <p className='mt-5 max-w-xl text-lg leading-relaxed text-(--ash)'>
            Sans carte bancaire. Si tu ne renouvelles pas à la fin, rien n’est
            débité : l’accès est simplement suspendu.
          </p>
          <ul className='mt-8 space-y-3'>
            {INCLUDED.map((item) => (
              <li key={item} className='flex items-start gap-3'>
                <Check
                  aria-hidden='true'
                  className='mt-0.5 size-5 shrink-0 text-(--leaf)'
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          {pendingEmail ? (
            <Card className='bg-white'>
              <AuthNotice icon={MailCheck} title='Vérifie ta boîte mail'>
                <p>
                  Nous avons envoyé un lien de confirmation à{' '}
                  <strong className='text-foreground'>{pendingEmail}</strong>.
                  Ouvre-le pour activer ton compte (valable 24 heures).
                </p>
                <p>Pense à regarder dans les courriers indésirables.</p>
                <ResendVerification email={pendingEmail} />
                <Button asChild variant='ghost' className='w-full'>
                  <Link to='/sign-in'>Aller à la connexion</Link>
                </Button>
              </AuthNotice>
            </Card>
          ) : (
            <Card className='gap-5 bg-white py-8'>
              <CardHeader>
                <CardTitle className='font-display text-2xl font-semibold tracking-tight'>
                  Créer mon restaurant
                </CardTitle>
                <CardDescription>
                  Déjà un compte ?{' '}
                  <Link
                    to='/sign-in'
                    className='underline underline-offset-4 hover:text-primary'
                  >
                    Se connecter
                  </Link>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <SignUpForm onVerificationRequired={setPendingEmail} />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </LandingFrame>
  )
}
