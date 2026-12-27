import { type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AuthNoticeProps {
  icon: LucideIcon
  title: string
  tone?: 'default' | 'success' | 'error'
  children?: React.ReactNode
}

const TONES = {
  default: 'bg-primary/10 text-primary',
  success: 'bg-emerald-500/10 text-emerald-600',
  error: 'bg-destructive/10 text-destructive',
} as const

/** Écran de message simple (email envoyé, lien invalide…) dans une carte d'authentification. */
export function AuthNotice({
  icon: Icon,
  title,
  tone = 'default',
  children,
}: AuthNoticeProps) {
  return (
    <div className='flex flex-col items-center gap-3 px-6 py-8 text-center'>
      <span
        className={cn(
          'flex size-12 items-center justify-center rounded-full',
          TONES[tone]
        )}
      >
        <Icon className='size-6' />
      </span>
      <h1 className='text-xl font-semibold tracking-tight'>{title}</h1>
      <div className='space-y-4 text-sm text-muted-foreground'>{children}</div>
    </div>
  )
}
