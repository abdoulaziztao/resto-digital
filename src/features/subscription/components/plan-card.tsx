import { MessageCircle } from 'lucide-react'
import { formatXof } from '@/lib/format'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { type PlanOffer } from '../domain'

interface PlanCardProps {
  plan: PlanOffer
  /** Lien pour souscrire (WhatsApp) ; absent si aucun contact n'est configuré. */
  subscribeUrl: string | null
  highlighted: boolean
}

export function PlanCard({ plan, subscribeUrl, highlighted }: PlanCardProps) {
  return (
    <Card className='gap-3 p-5' data-testid={`plan-${plan.code}`}>
      <div className='flex items-center justify-between gap-2'>
        <h3 className='text-lg font-semibold'>{plan.name}</h3>
        {highlighted && <Badge>Le plus avantageux</Badge>}
      </div>
      <div>
        <p className='text-2xl font-bold'>{formatXof(plan.priceXof)}</p>
        <p className='text-sm text-muted-foreground'>
          pour {plan.durationMonths} mois
          {plan.durationMonths > 1 &&
            ` · soit ${formatXof(plan.perMonth)} par mois`}
        </p>
      </div>
      {plan.savings > 0 && (
        <p className='text-sm font-medium text-emerald-700 dark:text-emerald-400'>
          Tu économises {formatXof(plan.savings)}
        </p>
      )}
      {subscribeUrl && (
        <Button
          asChild
          variant={highlighted ? 'default' : 'outline'}
          className='mt-auto'
        >
          <a href={subscribeUrl} target='_blank' rel='noreferrer'>
            <MessageCircle /> Choisir cette formule
          </a>
        </Button>
      )}
    </Card>
  )
}
