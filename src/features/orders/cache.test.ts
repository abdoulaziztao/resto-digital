import { QueryClient } from '@tanstack/react-query'
import { beforeEach, describe, expect, it } from 'vitest'
import { activeOrdersKey, upsertOrder } from './cache'
import { type Order } from './schemas'
import { buildOrder } from './test-data'

describe('cache des commandes actives', () => {
  let queryClient: QueryClient
  const list = () => queryClient.getQueryData<Order[]>(activeOrdersKey)

  beforeEach(() => {
    queryClient = new QueryClient()
    queryClient.setQueryData(activeOrdersKey, [buildOrder({ id: 'a' })])
  })

  it('ajoute une nouvelle commande', () => {
    upsertOrder(queryClient, buildOrder({ id: 'b' }))
    expect(list()?.map((o) => o.id)).toEqual(['a', 'b'])
  })

  it('met à jour une commande existante sans doublon', () => {
    upsertOrder(queryClient, buildOrder({ id: 'a', orderStatus: 'PREPARING' }))
    expect(list()).toHaveLength(1)
    expect(list()?.[0].orderStatus).toBe('PREPARING')
  })

  it('retire la commande quand elle devient servie et payée', () => {
    upsertOrder(
      queryClient,
      buildOrder({ id: 'a', orderStatus: 'SERVED', paid: true })
    )
    expect(list()).toEqual([])
  })

  it('retire la commande annulée', () => {
    upsertOrder(queryClient, buildOrder({ id: 'a', orderStatus: 'CANCELLED' }))
    expect(list()).toEqual([])
  })
})
