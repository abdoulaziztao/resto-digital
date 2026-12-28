import { useState } from 'react'
import { Banknote } from 'lucide-react'
import { formatXof } from '@/lib/format'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { BarChart } from './components/bar-chart'
import { Panel } from './components/panel'
import { PeriodSwitch } from './components/period-switch'
import { ProgressRow } from './components/progress-row'
import { StatCard } from './components/stat-card'
import { TrophyCard } from './components/trophy-card'
import {
  formatDuration,
  PERIODS,
  share,
  visibleHours,
  WEEKDAYS,
} from './domain'
import { useStats } from './hooks'
import { type StatsPeriod } from './schemas'

export function StatsPage() {
  const [period, setPeriod] = useState<StatsPeriod>('day')
  const query = useStats(period)
  const stats = query.data
  // Aucune vente sur la période : « −100 % » n'apprendrait rien et serait alarmant
  const hasSales = (stats?.totals.orders ?? 0) > 0
  const versus = PERIODS.find((item) => item.value === period)!.versus

  return (
    <>
      <PageHeader
        title='Statistiques'
        description='Les ventes de ton restaurant, en un coup d’œil.'
      />

      <Main className='@container space-y-5'>
        <PeriodSwitch value={period} onChange={setPeriod} />

        {query.isError ? (
          <Alert variant='destructive'>
            <AlertTitle>Impossible de charger les statistiques</AlertTitle>
            <AlertDescription className='flex flex-wrap items-center gap-3'>
              Vérifie ta connexion, puis réessaie.
              <Button variant='outline' onClick={() => void query.refetch()}>
                Réessayer
              </Button>
            </AlertDescription>
          </Alert>
        ) : (
          <>
            <div className='grid grid-cols-2 gap-3 @3xl:grid-cols-4'>
              <StatCard
                label="Chiffre d'affaires"
                value={stats && formatXof(stats.totals.revenue)}
                trend={hasSales ? stats?.trend.revenue : null}
                versus={versus}
              />
              <StatCard
                label='Commandes'
                value={stats?.totals.orders}
                trend={hasSales ? stats?.trend.orders : null}
                versus={versus}
              />
              <StatCard
                label='Panier moyen'
                value={stats && formatXof(stats.totals.averageBasket)}
                trend={hasSales ? stats?.trend.averageBasket : null}
                versus={versus}
              />
              <StatCard label='Annulées' value={stats?.totals.cancelled} />
            </div>

            {stats && stats.toCollect.orders > 0 && (
              <p className='flex flex-wrap items-center gap-x-2 rounded-xl border border-brand-saffron/50 bg-brand-saffron/15 px-4 py-3 text-sm'>
                <Banknote className='size-5 shrink-0' aria-hidden='true' />
                <span className='font-semibold'>À encaisser</span>
                <span>
                  {stats.toCollect.orders} commande
                  {stats.toCollect.orders > 1 ? 's' : ''} servie
                  {stats.toCollect.orders > 1 ? 's' : ''} sans paiement :{' '}
                  <strong>{formatXof(stats.toCollect.amount)}</strong>
                </span>
              </p>
            )}

            {stats && stats.totals.orders === 0 ? (
              <p className='rounded-xl border border-dashed p-10 text-center text-muted-foreground'>
                Aucune commande sur cette période pour le moment.
              </p>
            ) : (
              stats && <StatsDetails stats={stats} period={period} />
            )}
          </>
        )}
      </Main>
    </>
  )
}

function StatsDetails({
  stats,
  period,
}: {
  stats: NonNullable<ReturnType<typeof useStats>['data']>
  period: StatsPeriod
}) {
  const hours = visibleHours(stats.ordersByHour)
  const { dineIn, takeAway } = stats.orderTypes
  const ordersTotal = dineIn.orders + takeAway.orders
  const topQuantity = Math.max(...stats.dishes.map((d) => d.quantity), 0)
  const topRevenue = Math.max(...stats.categories.map((c) => c.revenue), 0)
  const topTableRevenue = Math.max(...stats.topTables.map((t) => t.revenue), 0)

  return (
    <>
      <TrophyCard dishes={stats.dishes} />

      <div className='grid items-start gap-4 @4xl:grid-cols-2'>
        <Panel title='Heures de pointe' description='Commandes par heure'>
          <BarChart
            bars={hours.map((hour) => ({
              label: `${hour}h`,
              value: stats.ordersByHour[hour],
            }))}
          />
        </Panel>

        {period !== 'day' && (
          <Panel
            title='Jours les plus chargés'
            description='Commandes par jour'
          >
            <BarChart
              bars={WEEKDAYS.map((label, index) => ({
                label,
                value: stats.ordersByWeekday[index],
              }))}
            />
          </Panel>
        )}

        <Panel title='Sur place ou à emporter'>
          <div className='flex h-3 overflow-hidden rounded-full bg-muted'>
            <div
              className='bg-brand-ink'
              style={{ width: `${share(dineIn.orders, ordersTotal)}%` }}
            />
            <div className='flex-1 bg-brand-saffron' />
          </div>
          <dl className='mt-3 grid grid-cols-2 gap-3 text-sm'>
            <div>
              <dt className='flex items-center gap-1.5 text-muted-foreground'>
                <span className='size-2.5 rounded-full bg-brand-ink' />
                Sur place
              </dt>
              <dd className='font-semibold'>
                {dineIn.orders} · {formatXof(dineIn.revenue)}
              </dd>
            </div>
            <div>
              <dt className='flex items-center gap-1.5 text-muted-foreground'>
                <span className='size-2.5 rounded-full bg-brand-saffron' />À
                emporter
              </dt>
              <dd className='font-semibold'>
                {takeAway.orders} · {formatXof(takeAway.revenue)}
              </dd>
            </div>
          </dl>
        </Panel>

        <Panel title='Service'>
          <dl className='grid grid-cols-3 gap-3 text-sm'>
            <div>
              <dt className='text-muted-foreground'>Préparation</dt>
              <dd className='font-display text-xl font-bold'>
                {formatDuration(stats.service.averagePrepMinutes)}
              </dd>
            </div>
            <div>
              <dt className='text-muted-foreground'>Appels serveur</dt>
              <dd className='font-display text-xl font-bold'>
                {stats.service.waiterCalls}
              </dd>
            </div>
            <div>
              <dt className='text-muted-foreground'>Additions</dt>
              <dd className='font-display text-xl font-bold'>
                {stats.service.billRequests}
              </dd>
            </div>
          </dl>
        </Panel>

        <Panel title='Chiffre d’affaires par catégorie'>
          <ul className='space-y-3'>
            {stats.categories.map((category) => (
              <ProgressRow
                key={category.name}
                label={category.name}
                detail={formatXof(category.revenue)}
                percent={share(category.revenue, topRevenue)}
              />
            ))}
          </ul>
        </Panel>

        <Panel title='Tables qui rapportent le plus'>
          {stats.topTables.length === 0 ? (
            <p className='text-sm text-muted-foreground'>
              Pas de commande sur place sur cette période.
            </p>
          ) : (
            <ul className='space-y-3'>
              {stats.topTables.map((table) => (
                <ProgressRow
                  key={table.table}
                  label={`Table ${table.table}`}
                  detail={`${table.orders} cmd · ${formatXof(table.revenue)}`}
                  percent={share(table.revenue, topTableRevenue)}
                />
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title='Ventes par plat' description='Classés par quantité vendue'>
        <ul className='grid gap-x-8 gap-y-3 @3xl:grid-cols-2'>
          {stats.dishes.map((dish) => (
            <ProgressRow
              key={dish.dishId}
              label={dish.name}
              detail={`${dish.quantity} × · ${formatXof(dish.revenue)}`}
              percent={share(dish.quantity, topQuantity)}
            />
          ))}
        </ul>
      </Panel>

      {stats.neverSold.length > 0 && (
        <Panel
          title='Jamais commandés'
          description='Des plats à retravailler, à mettre en avant ou à retirer de la carte.'
        >
          <ul className='flex flex-wrap gap-2'>
            {stats.neverSold.map((dish) => (
              <li
                key={dish.dishId}
                className='rounded-full bg-muted px-3 py-1.5 text-sm'
              >
                {dish.name}
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </>
  )
}
