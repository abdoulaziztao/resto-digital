import { type ReactNode } from 'react'

interface ProgressRowProps {
  label: ReactNode
  detail: string
  /** 0 à 100 */
  percent: number
}

/** Une ligne de classement : libellé, valeur et barre proportionnelle. */
export function ProgressRow({ label, detail, percent }: ProgressRowProps) {
  return (
    <li className='space-y-1.5'>
      <div className='flex items-baseline justify-between gap-3 text-sm'>
        <span className='min-w-0 truncate font-medium'>{label}</span>
        <span className='shrink-0 text-muted-foreground tabular-nums'>
          {detail}
        </span>
      </div>
      <div className='h-2 overflow-hidden rounded-full bg-muted'>
        <div
          className='h-full rounded-full bg-primary'
          style={{ width: `${percent}%` }}
        />
      </div>
    </li>
  )
}
