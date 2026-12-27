import { BellRing, Check, Receipt } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useResolveCall, usePendingCalls } from '../hooks'
import { CALL_LABELS } from '../schemas'

/** Bandeau des tables qui attendent un serveur ou l'addition. Invisible s'il n'y en a pas. */
export function CallsBar() {
  const { data: calls = [] } = usePendingCalls()
  const resolve = useResolveCall()

  if (calls.length === 0) return null

  return (
    <section
      aria-label='Appels des tables'
      className='flex flex-wrap gap-2 rounded-xl border border-amber-300/60 bg-amber-50 p-3 dark:border-amber-500/30 dark:bg-amber-950/30'
    >
      {calls.map((call) => {
        const Icon = call.type === 'REQUEST_BILL' ? Receipt : BellRing
        const busy = resolve.isPending && resolve.variables === call.id
        return (
          <div
            key={call.id}
            className='flex items-center gap-3 rounded-lg bg-background px-3 py-2 text-base shadow-xs'
          >
            <Icon className='size-5 text-amber-600' />
            <span>
              <strong>Table {call.tableNumber}</strong> {CALL_LABELS[call.type]}
            </span>
            <Button
              variant='outline'
              className='h-10'
              disabled={busy}
              onClick={() => resolve.mutate(call.id)}
            >
              <Check /> Fait
            </Button>
          </div>
        )
      })}
    </section>
  )
}
