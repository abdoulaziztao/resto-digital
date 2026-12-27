import { Loader2, Mail } from 'lucide-react'
import { useRateLimitLock } from '@/hooks/use-rate-limit-lock'
import { Button } from '@/components/ui/button'
import { RateLimitAlert } from '@/components/rate-limit-alert'
import { useResendVerification } from '../hooks'

/** Bouton « Renvoyer l'email de confirmation » (3 envois par heure et par adresse côté backend). */
export function ResendVerification({ email }: { email: string }) {
  const resend = useResendVerification()
  const lock = useRateLimitLock()

  return (
    <div className='space-y-3'>
      {lock.locked && (
        <RateLimitAlert
          remaining={lock.remaining}
          title='Trop d’envois'
          message='Tu as déjà demandé plusieurs emails. Réessaie dans'
        />
      )}
      <Button
        type='button'
        variant='outline'
        className='w-full'
        disabled={resend.isPending || lock.locked}
        onClick={() => resend.mutate(email, { onError: lock.handleError })}
      >
        {resend.isPending ? <Loader2 className='animate-spin' /> : <Mail />}
        Renvoyer l’email
      </Button>
    </div>
  )
}
