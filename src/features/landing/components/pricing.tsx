import { Link } from '@tanstack/react-router'
import { formatXof } from '@/lib/format'
import { Skeleton } from '@/components/ui/skeleton'
import { usePlans } from '@/features/subscription/hooks'
import { PRIMARY_BUTTON } from './button-styles'

export function Pricing() {
  const plans = usePlans()
  const offers = plans.data ?? []
  const bestSaving = Math.max(0, ...offers.map((plan) => plan.savings))

  return (
    <section id='tarifs' className='scroll-mt-4 border-t border-(--rule)'>
      <div className='mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-20'>
        <h2 className='max-w-xl font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl'>
          30 jours gratuits, puis un prix simple
        </h2>
        <p className='mt-4 max-w-xl text-lg leading-relaxed text-(--ash)'>
          Tu testes tout sans carte bancaire. Ensuite, tu choisis la durée qui
          te convient et tu paies par Mobile Money.
        </p>

        {plans.isPending && (
          <div className='mt-10 grid gap-6 md:grid-cols-3'>
            <Skeleton className='h-32' />
            <Skeleton className='h-32' />
            <Skeleton className='h-32' />
          </div>
        )}

        {plans.isError && (
          <p className='mt-10 text-(--ash)'>
            Les tarifs ne se chargent pas pour le moment. Recharge la page dans
            un instant.
          </p>
        )}

        {offers.length > 0 && (
          <ul className='mt-10 grid divide-y divide-(--rule) border-y border-(--rule) md:auto-cols-fr md:grid-flow-col md:divide-x md:divide-y-0'>
            {offers.map((plan) => (
              <li
                key={plan.code}
                data-testid={`landing-plan-${plan.code}`}
                className='py-6 md:px-8 md:first:pl-0 md:last:pr-0'
              >
                <h3 className='font-display text-xl font-semibold'>
                  {plan.name}
                </h3>
                <p className='mt-3 font-display text-4xl font-bold'>
                  {formatXof(plan.priceXof)}
                </p>
                <p className='text-(--ash)'>
                  pour {plan.durationMonths} mois
                  {plan.durationMonths > 1 &&
                    `, soit ${formatXof(plan.perMonth)} par mois`}
                </p>
                {plan.savings > 0 && (
                  <p
                    className={
                      plan.savings === bestSaving
                        ? 'mt-2 font-semibold text-(--leaf)'
                        : 'mt-2 text-(--leaf)'
                    }
                  >
                    {formatXof(plan.savings)} économisés
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}

        <div className='mt-8'>
          <Link to='/sign-up' className={PRIMARY_BUTTON}>
            Commencer l’essai gratuit
          </Link>
        </div>
      </div>
    </section>
  )
}
