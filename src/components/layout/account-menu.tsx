import { LogOut } from 'lucide-react'
import { cn, getDisplayNameInitials } from '@/lib/utils'
import { useTheme } from '@/context/theme-provider'
import useDialogState from '@/hooks/use-dialog-state'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { SignOutDialog } from '@/components/sign-out-dialog'
import { useMe } from '@/features/auth/queries'

const THEMES = [
  { value: 'light', label: 'Clair' },
  { value: 'dark', label: 'Sombre' },
  { value: 'system', label: 'Comme l’appareil' },
] as const

interface AccountMenuProps {
  className?: string
  /** Côté d'ouverture du menu : à droite du rail, en dessous dans l'en-tête. */
  side?: 'right' | 'bottom'
}

/** Compte connecté : identité, thème d'affichage et déconnexion. */
export function AccountMenu({ className, side = 'bottom' }: AccountMenuProps) {
  const me = useMe()
  const { theme, setTheme } = useTheme()
  const [open, setOpen] = useDialogState()

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label='Mon compte'
          className={cn('rounded-full outline-offset-2', className)}
        >
          <Avatar className='size-11'>
            <AvatarFallback className='bg-brand-saffron font-semibold text-brand-ink'>
              {getDisplayNameInitials(me.name)}
            </AvatarFallback>
          </Avatar>
        </DropdownMenuTrigger>
        <DropdownMenuContent side={side} align='end' className='w-64'>
          <DropdownMenuLabel className='font-normal'>
            <p className='font-semibold'>{me.name}</p>
            <p className='text-sm text-muted-foreground'>{me.email}</p>
            {me.restaurant && (
              <p className='text-sm text-muted-foreground'>
                {me.restaurant.name}
              </p>
            )}
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuLabel className='text-xs text-muted-foreground'>
            Affichage
          </DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={theme}
            onValueChange={(value) => setTheme(value as typeof theme)}
          >
            {THEMES.map((item) => (
              <DropdownMenuRadioItem
                key={item.value}
                value={item.value}
                className='py-2.5'
              >
                {item.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant='destructive'
            className='py-2.5'
            onClick={() => setOpen(true)}
          >
            <LogOut /> Se déconnecter
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <SignOutDialog open={!!open} onOpenChange={setOpen} />
    </>
  )
}
