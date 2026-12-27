import { cn } from '@/lib/utils'

type MainProps = React.HTMLAttributes<HTMLElement> & {
  /** Page à hauteur d'écran : le contenu défile à l'intérieur (tableau des commandes). */
  fixed?: boolean
  ref?: React.Ref<HTMLElement>
}

export function Main({ fixed, className, ...props }: MainProps) {
  return (
    <main
      id='content'
      data-layout={fixed ? 'fixed' : 'auto'}
      className={cn(
        'px-4 pt-5 pb-6 md:px-8',
        fixed && 'flex min-h-0 grow flex-col',
        className
      )}
      {...props}
    />
  )
}
