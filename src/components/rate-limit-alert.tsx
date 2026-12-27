import { Timer } from 'lucide-react'
import { formatCountdown } from '@/hooks/use-countdown'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

interface RateLimitAlertProps {
  /** Secondes restantes avant de pouvoir réessayer. */
  remaining: number
  title?: string
  /** Début de la phrase, avant le compte à rebours. */
  message?: string
}

/** Message de blocage temporaire (trop de tentatives), avec compte à rebours. */
export function RateLimitAlert({
  remaining,
  title = 'Trop de tentatives',
  message = 'Pour protéger ton compte, réessaie dans',
}: RateLimitAlertProps) {
  return (
    <Alert variant='destructive' role='alert'>
      <Timer />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>
        <p>
          {message}{' '}
          <strong className='tabular-nums'>{formatCountdown(remaining)}</strong>
          .
        </p>
      </AlertDescription>
    </Alert>
  )
}
