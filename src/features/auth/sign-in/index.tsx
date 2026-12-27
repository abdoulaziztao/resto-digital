import { Link, useSearch } from '@tanstack/react-router'
import { CircleCheck } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { AuthCard, AuthLayout } from '../auth-layout'
import { UserAuthForm } from './components/user-auth-form'

export function SignIn() {
  const { redirect, registered } = useSearch({ from: '/(auth)/sign-in' })

  return (
    <AuthLayout>
      <AuthCard>
        <CardHeader>
          <CardTitle className='text-2xl font-semibold tracking-tight'>
            Connexion
          </CardTitle>
          <CardDescription>
            Entre ton email et ton mot de passe pour accéder à ton restaurant.
            <br className='max-sm:hidden' /> Pas encore de compte ?{' '}
            <Link
              to='/sign-up'
              className='text-nowrap underline underline-offset-4 hover:text-primary'
            >
              Créer un compte
            </Link>
          </CardDescription>
        </CardHeader>
        <CardContent className='grid gap-4'>
          {registered && (
            <Alert>
              <CircleCheck />
              <AlertTitle>Compte créé</AlertTitle>
              <AlertDescription>
                Connecte-toi pour accéder à ton tableau de bord.
              </AlertDescription>
            </Alert>
          )}
          <UserAuthForm redirectTo={redirect} />
        </CardContent>
      </AuthCard>
    </AuthLayout>
  )
}
