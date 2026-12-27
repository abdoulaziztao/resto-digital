import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from '@tanstack/react-query'
import { describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { NetworkActivity } from './network-activity'

function Slow() {
  useQuery({
    queryKey: ['slow'],
    queryFn: () =>
      new Promise<string>((resolve) => setTimeout(() => resolve('ok'), 600)),
  })
  return null
}

function setup() {
  const client = new QueryClient()
  return render(
    <QueryClientProvider client={client}>
      <NetworkActivity showAfterMs={50} slowAfterMs={200} />
      <Slow />
    </QueryClientProvider>
  )
}

describe('NetworkActivity', () => {
  it('affiche la barre puis le message de lenteur, qui disparaissent à la fin', async () => {
    const screen = await setup()
    await expect.element(screen.getByRole('progressbar')).toBeInTheDocument()
    await expect.element(screen.getByRole('status')).toBeInTheDocument()
    await expect
      .element(screen.getByRole('progressbar'))
      .not.toBeInTheDocument()
  })
})
