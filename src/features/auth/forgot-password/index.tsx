import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { MailCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { AuthCard, AuthLayout } from '../auth-layout'
import { AuthNotice } from '../components/auth-notice'
import { ForgotPasswordForm } from './components/forgot-password-form'

export function ForgotPassword() {
  const [sentTo, setSentTo] = useState<string | null>(null)

  if (sentTo) {
    return (
      <AuthLayout>
        <AuthCard>
          <AuthNotice icon={MailCheck} title='Regarde ta boîte mail'>
            {/* Le backend répond pareil que l'adresse existe ou non : on ne promet donc rien de plus */}
            <p>
              Si un compte existe avec{' '}
              <strong className='text-foreground'>{sentTo}</strong>, tu vas
              recevoir un lien pour choisir un nouveau mot de passe (valable 1
              heure).
            </p>
            <Button asChild variant='outline' className='w-full'>
              <Link to='/sign-in'>Retour à la connexion</Link>
            </Button>
          </AuthNotice>
        </AuthCard>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <AuthCard>
        <CardHeader>
          <CardTitle className='text-2xl font-semibold tracking-tight'>
            Mot de passe oublié
          </CardTitle>
          <CardDescription>
            Entre l’email de ton compte, nous t’envoyons un lien pour choisir un
            nouveau mot de passe.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ForgotPasswordForm onSent={setSentTo} />
        </CardContent>
        <CardFooter>
          <p className='mx-auto px-8 text-center text-sm text-balance text-muted-foreground'>
            Tu t’en souviens ?{' '}
            <Link
              to='/sign-in'
              className='underline underline-offset-4 hover:text-primary'
            >
              Se connecter
            </Link>
          </p>
        </CardFooter>
      </AuthCard>
    </AuthLayout>
  )
}
