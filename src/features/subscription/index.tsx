import { env } from '@/config/env'
import { Mail } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { useMe } from '@/features/auth/queries'
import { PlanCard } from './components/plan-card'
import { StatusCard } from './components/status-card'
import { subscribeMessage, summarize, whatsappUrl } from './domain'
import { usePlans, useSubscription } from './hooks'

const HOW_TO_PAY = [
  'Choisis la formule qui te convient.',
  'Clique sur « Choisir cette formule » : tu nous écris sur WhatsApp.',
  'Nous t’indiquons comment payer (Mobile Money). Envoie-nous la référence de la transaction.',
  'Nous activons ton abonnement, sans interruption : les mois restants s’ajoutent.',
]

export function SubscriptionPage() {
  const me = useMe()
  const subscription = useSubscription()
  const plans = usePlans()

  const restaurantName = me.restaurant?.name ?? ''
  const data = subscription.data
  const billingEnabled = data?.billingEnabled ?? true
  const currentPlanName = plans.data?.find(
    (p) => p.code === data?.planCode
  )?.name
  const bestValue = plans.data?.length
    ? plans.data[plans.data.length - 1].code
    : null

  return (
    <>
      <PageHeader
        title='Abonnement'
        description={`Ton accès à ${restaurantName || 'Resto Digital'}.`}
      />
      <Main>
        {subscription.isLoading ? (
          <Skeleton className='h-20 rounded-xl' />
        ) : data ? (
          <StatusCard summary={summarize(data, currentPlanName)} />
        ) : (
          <p className='text-sm text-destructive' role='alert'>
            Impossible de charger l’état de ton abonnement. Réessaie dans un
            instant.
          </p>
        )}

        {me.role !== 'ADMIN' ? (
          <p className='mt-6 text-sm text-muted-foreground'>
            Seul le propriétaire du restaurant peut renouveler l’abonnement.
            Préviens-le pour retrouver l’accès.
          </p>
        ) : billingEnabled ? (
          <>
            <h2 className='mt-8 mb-3 text-lg font-semibold'>Formules</h2>
            {plans.isLoading ? (
              <div className='grid gap-3 sm:grid-cols-3'>
                {Array.from({ length: 3 }, (_, i) => (
                  <Skeleton key={i} className='h-44 rounded-xl' />
                ))}
              </div>
            ) : plans.data?.length ? (
              <div className='grid gap-3 sm:grid-cols-2 xl:grid-cols-3'>
                {plans.data.map((plan) => (
                  <PlanCard
                    key={plan.code}
                    plan={plan}
                    highlighted={
                      plan.code === bestValue && plans.data.length > 1
                    }
                    subscribeUrl={whatsappUrl(
                      env.support.whatsapp,
                      subscribeMessage(restaurantName, plan.name)
                    )}
                  />
                ))}
              </div>
            ) : (
              <p className='text-sm text-muted-foreground'>
                Aucune formule disponible pour le moment.
              </p>
            )}

            <h2 className='mt-8 mb-3 text-lg font-semibold'>Comment payer ?</h2>
            <ol className='list-decimal space-y-1.5 ps-5 text-sm'>
              {HOW_TO_PAY.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            {env.support.email && (
              <p className='mt-4 flex items-center gap-2 text-sm text-muted-foreground'>
                <Mail className='size-4' /> Une question ?{' '}
                <a
                  className='underline underline-offset-2'
                  href={`mailto:${env.support.email}`}
                >
                  {env.support.email}
                </a>
              </p>
            )}
            {!env.support.whatsapp && !env.support.email && (
              <p className='mt-4 text-sm text-muted-foreground'>
                Contacte l’équipe pour souscrire.
              </p>
            )}
          </>
        ) : null}
      </Main>
    </>
  )
}
