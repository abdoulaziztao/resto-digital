import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { Loader2, UserPlus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useRateLimitLock } from '@/hooks/use-rate-limit-lock'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/password-input'
import { RateLimitAlert } from '@/components/rate-limit-alert'
import { useRegister } from '../../hooks'
import { toRegisterRequest } from '../../mappers'
import { registerFormSchema, type RegisterFormValues } from '../../schemas'

interface SignUpFormProps extends React.HTMLAttributes<HTMLFormElement> {
  /** Appelé quand le compte est créé mais que l'email doit encore être confirmé. */
  onVerificationRequired: (email: string) => void
}

export function SignUpForm({
  className,
  onVerificationRequired,
  ...props
}: SignUpFormProps) {
  const navigate = useNavigate()
  const register = useRegister()
  const lock = useRateLimitLock()

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      restaurantName: '',
      city: '',
      phone: '',
      ownerName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  })

  function onSubmit(values: RegisterFormValues) {
    register.mutate(toRegisterRequest(values), {
      onSuccess: (response) => {
        if (response.verificationRequired) {
          onVerificationRequired(response.email)
          return
        }
        // Pas de confirmation d'email exigée : direction la connexion, avec un message de bienvenue
        void navigate({ to: '/sign-in', search: { registered: true } })
      },
      onError: lock.handleError,
    })
  }

  const busy = register.isPending

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className={cn('grid gap-3', className)}
        {...props}
      >
        <p className='text-sm font-medium'>Ton restaurant</p>
        <FormField
          control={form.control}
          name='restaurantName'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nom du restaurant</FormLabel>
              <FormControl>
                <Input
                  placeholder='Chez Awa'
                  autoComplete='organization'
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className='grid gap-3 sm:grid-cols-2'>
          <FormField
            control={form.control}
            name='city'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Ville (facultatif)</FormLabel>
                <FormControl>
                  <Input
                    placeholder='Ouagadougou'
                    autoComplete='address-level2'
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='phone'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Téléphone (facultatif)</FormLabel>
                <FormControl>
                  <Input
                    type='tel'
                    placeholder='+226 70 00 00 00'
                    autoComplete='tel'
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <p className='mt-2 text-sm font-medium'>Ton compte</p>
        <FormField
          control={form.control}
          name='ownerName'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Ton nom</FormLabel>
              <FormControl>
                <Input
                  placeholder='Awa Traoré'
                  autoComplete='name'
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='email'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input
                  type='email'
                  autoComplete='username'
                  placeholder='nom@exemple.com'
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='password'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Mot de passe</FormLabel>
              <FormControl>
                <PasswordInput
                  autoComplete='new-password'
                  placeholder='********'
                  {...field}
                />
              </FormControl>
              <FormDescription>8 caractères minimum.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='confirmPassword'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Confirmer le mot de passe</FormLabel>
              <FormControl>
                <PasswordInput
                  autoComplete='new-password'
                  placeholder='********'
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {lock.locked && (
          <RateLimitAlert
            remaining={lock.remaining}
            title='Trop d’inscriptions'
            message='Trop de comptes ont été créés depuis cette connexion. Réessaie dans'
          />
        )}
        <Button className='mt-2' disabled={busy || lock.locked}>
          {busy ? <Loader2 className='animate-spin' /> : <UserPlus />}
          Créer mon compte
        </Button>
      </form>
    </Form>
  )
}
