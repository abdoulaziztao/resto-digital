import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  CircleAlert,
} from 'lucide-react'
import { Toaster as Sonner, ToasterProps } from 'sonner'
import { useTheme } from '@/context/theme-provider'

/** Notifications en haut, au centre : visibles sans masquer les boutons d'action du bas. */
export function Toaster({ ...props }: ToasterProps) {
  const { theme = 'system' } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps['theme']}
      position='top-center'
      offset={16}
      mobileOffset={12}
      className='toaster group'
      icons={{
        info: <BellRing className='size-5 text-brand-saffron' />,
        success: <CheckCircle2 className='size-5 text-emerald-400' />,
        warning: <AlertTriangle className='size-5 text-brand-saffron' />,
        error: <CircleAlert className='size-5 text-red-400' />,
      }}
      toastOptions={{
        classNames: {
          toast:
            'w-full! gap-3! rounded-2xl! border-0! bg-brand-ink! px-4! py-3.5! text-[15px]! font-medium! text-white! shadow-xl! ring-1! ring-white/10!',
          title: 'font-semibold!',
          description: 'text-white/70!',
          icon: 'mx-0!',
          closeButton: 'bg-brand-ink! text-white! border-white/20!',
        },
      }}
      {...props}
    />
  )
}
