import { AccountMenu } from './account-menu'

interface PageHeaderProps {
  title: string
  description?: string
  /** Boutons d'action de la page, alignés à droite. */
  actions?: React.ReactNode
}

/** En-tête commun des pages du tableau de bord : titre, actions et (sur mobile) compte. */
export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <header className='flex flex-wrap items-center justify-between gap-3 px-4 pt-6 pb-1 md:px-8 md:pt-9'>
      <div className='min-w-0'>
        <h1 className='font-display text-2xl font-bold tracking-tight md:text-3xl'>
          {title}
        </h1>
        {description && (
          <p className='mt-0.5 text-muted-foreground'>{description}</p>
        )}
      </div>
      <div className='flex items-center gap-2'>
        {actions}
        <AccountMenu />
      </div>
    </header>
  )
}
