import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { LinkIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { AuthCard, AuthLayout } from '../auth-layout'
import { AuthNotice } from '../components/auth-notice'
import { ResetPasswordForm } from './components/reset-password-form'

export function ResetPassword({ token }: { token: string | undefined }) {
  const navigate = useNavigate()
  const [rejected, setRejected] = useState(false)

  // Sans jeton (adresse tronquée) ou avec un jeton refusé : même écran, même issue
  if (!token || rejected) {
    return (
      <AuthLayout>
        <AuthCard>
          <AuthNotice
            icon={LinkIcon}
            tone='error'
            title='Lien invalide ou expiré'
          >
            <p>
              Ce lien ne fonctionne plus. Il est valable 1 heure et ne peut être
              utilisé qu’une seule fois.
            </p>
            <Button asChild className='w-full'>
              <Link to='/forgot-password'>Demander un nouveau lien</Link>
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
            Nouveau mot de passe
          </CardTitle>
          <CardDescription>
            Choisis un mot de passe que tu n’utilises nulle part ailleurs.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResetPasswordForm
            token={token}
            onLinkRejected={() => setRejected(true)}
            onDone={() => {
              toast.success('Mot de passe modifié. Tu peux te connecter.')
              void navigate({ to: '/sign-in', replace: true })
            }}
          />
        </CardContent>
      </AuthCard>
    </AuthLayout>
  )
}
