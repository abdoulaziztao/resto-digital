import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { KeyRound, Loader2 } from 'lucide-react'
import { toApiError } from '@/lib/api/errors'
import { cn } from '@/lib/utils'
import { Alert, AlertDescription } from '@/components/ui/alert'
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
import { PasswordInput } from '@/components/password-input'
import { useResetPassword } from '../../hooks'
import {
  resetPasswordFormSchema,
  type ResetPasswordValues,
} from '../../schemas'

interface ResetPasswordFormProps extends Omit<
  React.HTMLAttributes<HTMLFormElement>,
  'onSubmit'
> {
  token: string
  onDone: () => void
  /** Lien invalide, expiré ou déjà utilisé : la page propose d'en redemander un. */
  onLinkRejected: () => void
}

export function ResetPasswordForm({
  token,
  onDone,
  onLinkRejected,
  className,
  ...props
}: ResetPasswordFormProps) {
  const reset = useResetPassword()

  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: { password: '', confirmPassword: '' },
  })

  function onSubmit({ password }: ResetPasswordValues) {
    reset.mutate(
      { token, newPassword: password },
      {
        onSuccess: onDone,
        // 400 = lien refusé. Les autres erreurs (réseau, serveur) restent affichées ici pour réessayer.
        onError: (error) => {
          if (toApiError(error).status === 400) onLinkRejected()
        },
      }
    )
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className={cn('grid gap-3', className)}
        {...props}
      >
        <FormField
          control={form.control}
          name='password'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nouveau mot de passe</FormLabel>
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
        {reset.isError && toApiError(reset.error).status !== 400 && (
          <Alert variant='destructive'>
            <AlertDescription>
              {toApiError(reset.error).message}
            </AlertDescription>
          </Alert>
        )}
        <Button className='mt-2' disabled={reset.isPending}>
          {reset.isPending ? (
            <Loader2 className='animate-spin' />
          ) : (
            <KeyRound />
          )}
          Changer le mot de passe
        </Button>
      </form>
    </Form>
  )
}
