import { Link } from '@tanstack/react-router'
import { CircleCheck, Loader2, LinkIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AuthCard, AuthLayout } from '../auth-layout'
import { AuthNotice } from '../components/auth-notice'
import { useVerifyEmail } from '../hooks'

export function VerifyEmail({ token }: { token: string | undefined }) {
  const verification = useVerifyEmail(token)

  return (
    <AuthLayout>
      <AuthCard>
        {verification.isSuccess ? (
          <AuthNotice icon={CircleCheck} tone='success' title='Email confirmé'>
            <p>Ton compte est activé. Tu peux maintenant te connecter.</p>
            <Button asChild className='w-full'>
              <Link to='/sign-in'>Se connecter</Link>
            </Button>
          </AuthNotice>
        ) : !token || verification.isError ? (
          <AuthNotice
            icon={LinkIcon}
            tone='error'
            title='Lien invalide ou expiré'
          >
            <p>
              Ce lien de confirmation n’est plus valable (24 heures, usage
              unique). Connecte-toi : nous pourrons t’en renvoyer un.
            </p>
            <Button asChild className='w-full'>
              <Link to='/sign-in'>Aller à la connexion</Link>
            </Button>
          </AuthNotice>
        ) : (
          <AuthNotice icon={Loader2} title='Confirmation en cours…' />
        )}
      </AuthCard>
    </AuthLayout>
  )
}
