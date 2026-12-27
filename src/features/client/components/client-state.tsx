import { AlertTriangle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import '../client-vitrine.css'
import { describeClientError } from '../errors'

export function ClientLoading({ label = 'Chargement…' }: { label?: string }) {
  return (
    <div className='client-vitrine flex min-h-svh flex-col items-center justify-center gap-4 bg-brand-ink text-white'>
      <span className='flex size-14 items-center justify-center rounded-2xl bg-brand-saffron text-brand-ink'>
        <Loader2 className='size-7 animate-spin' />
      </span>
      <p className='text-sm text-white/75'>{label}</p>
    </div>
  )
}

export function ClientError({
  error,
  onRetry,
}: {
  error: unknown
  onRetry?: () => void
}) {
  const { title, description } = describeClientError(error)
  return (
    <div
      role='alert'
      className='client-vitrine mx-auto flex min-h-svh max-w-sm flex-col items-center justify-center gap-3 bg-background px-6 text-center'
    >
      <span className='flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive'>
        <AlertTriangle className='size-6' />
      </span>
      <h1 className='text-lg font-semibold'>{title}</h1>
      <p className='text-sm text-muted-foreground'>{description}</p>
      {onRetry && (
        <Button variant='outline' onClick={onRetry}>
          Réessayer
        </Button>
      )}
    </div>
  )
}
