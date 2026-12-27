import { useNavigate, useRouter } from '@tanstack/react-router'
import { HOME_PATH } from '@/config/routes'
import { Button } from '@/components/ui/button'

export function ForbiddenError() {
  const navigate = useNavigate()
  const { history } = useRouter()
  return (
    <div className='h-svh'>
      <div className='m-auto flex h-full w-full flex-col items-center justify-center gap-2'>
        <h1 className='text-[7rem] leading-tight font-bold'>403</h1>
        <span className='font-medium'>Accès refusé</span>
        <p className='text-center text-muted-foreground'>
          Tu n’as pas l’autorisation <br />
          d’ouvrir cette page.
        </p>
        <div className='mt-6 flex gap-4'>
          <Button variant='outline' onClick={() => history.go(-1)}>
            Retour
          </Button>
          <Button onClick={() => navigate({ to: HOME_PATH })}>
            Retour à l’accueil
          </Button>
        </div>
      </div>
    </div>
  )
}
