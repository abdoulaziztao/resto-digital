import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useRateLimitLock } from '@/hooks/use-rate-limit-lock'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { RateLimitAlert } from '@/components/rate-limit-alert'
import { useForgotPassword } from '../../hooks'
import {
  forgotPasswordFormSchema,
  type ForgotPasswordValues,
} from '../../schemas'

interface ForgotPasswordFormProps extends Omit<
  React.HTMLAttributes<HTMLFormElement>,
  'onSubmit'
> {
  onSent: (email: string) => void
}

export function ForgotPasswordForm({
  className,
  onSent,
  ...props
}: ForgotPasswordFormProps) {
  const forgot = useForgotPassword()
  const lock = useRateLimitLock()

  const form = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordFormSchema),
    defaultValues: { email: '' },
  })

  function onSubmit({ email }: ForgotPasswordValues) {
    const trimmed = email.trim()
    forgot.mutate(trimmed, {
      onSuccess: () => onSent(trimmed),
      onError: lock.handleError,
    })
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
        {lock.locked && (
          <RateLimitAlert
            remaining={lock.remaining}
            title='Trop de demandes'
            message='Tu as déjà demandé plusieurs liens. Réessaie dans'
          />
        )}
        <Button className='mt-2' disabled={forgot.isPending || lock.locked}>
          Recevoir le lien
          {forgot.isPending ? (
            <Loader2 className='animate-spin' />
          ) : (
            <ArrowRight />
          )}
        </Button>
      </form>
    </Form>
  )
}
