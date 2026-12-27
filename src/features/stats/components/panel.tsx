import { type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface PanelProps {
  title: string
  description?: string
  children: ReactNode
  className?: string
}

/** Bloc de contenu du tableau de bord : titre, sous-titre et contenu. */
export function Panel({ title, description, children, className }: PanelProps) {
  return (
    <section
      className={cn('rounded-xl border bg-card p-4 @3xl:p-5', className)}
    >
      <h2 className='font-display text-base font-semibold'>{title}</h2>
      {description && (
        <p className='text-sm text-muted-foreground'>{description}</p>
      )}
      <div className='mt-4'>{children}</div>
    </section>
  )
}
