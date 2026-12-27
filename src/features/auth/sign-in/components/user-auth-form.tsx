import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from '@tanstack/react-router'
import { Loader2, LogIn, TriangleAlert } from 'lucide-react'
import { toApiError } from '@/lib/api/errors'
import { cn } from '@/lib/utils'
import { useCountdown } from '@/hooks/use-countdown'
import { Alert, AlertDescription } from '@/components/ui/alert'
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
import { PasswordInput } from '@/components/password-input'
import { RateLimitAlert } from '@/components/rate-limit-alert'
import { ResendVerification } from '../../components/resend-verification'
import { EMAIL_NOT_VERIFIED, useLogin } from '../../hooks'
import { loginFormSchema, type LoginCredentials } from '../../schemas'
import { safeRedirect } from '../../utils'

/** Après combien d'échecs on prévient du blocage (le backend bloque au 5e). */
const WARN_AFTER_FAILURES = 3
/** Attente par défaut si le serveur ne précise pas la durée du blocage. */
const FALLBACK_LOCK_SECONDS = 60

interface UserAuthFormProps extends React.HTMLAttributes<HTMLFormElement> {
  redirectTo?: string
}

export function UserAuthForm({
  className,
  redirectTo,
  ...props
}: UserAuthFormProps) {
  const navigate = useNavigate()
  const { mutate: signIn, isPending } = useLogin()
  const lock = useCountdown()
  const [failures, setFailures] = useState(0)
  // Email du compte dont l'adresse n'est pas encore confirmée
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null)
  const isLocked = lock.remaining > 0

  const form = useForm<LoginCredentials>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: '', password: '' },
  })

  function onSubmit(credentials: LoginCredentials) {
    if (isLocked) return
    setUnverifiedEmail(null)
    signIn(credentials, {
      onSuccess: () =>
        navigate({ to: safeRedirect(redirectTo), replace: true }),
      onError: (error) => {
        const apiError = toApiError(error)
        if (apiError.code === EMAIL_NOT_VERIFIED) {
          setUnverifiedEmail(credentials.email.trim())
        } else if (apiError.isRateLimited) {
          lock.start(apiError.retryAfterSeconds ?? FALLBACK_LOCK_SECONDS)
          setFailures(0)
        } else if (apiError.isUnauthorized) {
          setFailures((count) => count + 1)
        }
      },
    })
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate // la validation est faite par zod, avec des messages en français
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
        <FormField
          control={form.control}
          name='password'
          render={({ field }) => (
            <FormItem>
              <div className='flex items-center justify-between gap-2'>
                <FormLabel>Mot de passe</FormLabel>
                <Link
                  to='/forgot-password'
                  className='text-sm font-medium text-muted-foreground hover:text-primary'
                >
                  Mot de passe oublié ?
                </Link>
              </div>
              <FormControl>
                <PasswordInput
                  autoComplete='current-password'
                  placeholder='********'
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {unverifiedEmail && (
          <Alert>
            <TriangleAlert />
            <AlertDescription>
              <div className='space-y-3'>
                <p>
                  Ton adresse email n’est pas encore confirmée. Ouvre le lien
                  reçu par email, ou demandes-en un nouveau.
                </p>
                <ResendVerification email={unverifiedEmail} />
              </div>
            </AlertDescription>
          </Alert>
        )}
        {isLocked && <RateLimitAlert remaining={lock.remaining} />}
        {!isLocked && failures >= WARN_AFTER_FAILURES && (
          <Alert>
            <TriangleAlert />
            <AlertDescription>
              Attention : après 5 essais ratés, l’accès est bloqué pendant 15
              minutes. Si tu as oublié ton mot de passe, utilise « Mot de passe
              oublié ? ».
            </AlertDescription>
          </Alert>
        )}
        <Button className='mt-2' disabled={isPending || isLocked}>
          {isPending ? <Loader2 className='animate-spin' /> : <LogIn />}
          Se connecter
        </Button>
      </form>
    </Form>
  )
}
