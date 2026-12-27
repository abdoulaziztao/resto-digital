import { QrCode } from 'lucide-react'
import { cn } from '@/lib/utils'

/** Pastille de marque : un QR code sur fond de couleur principale. */
export function Logo({ className }: { className?: string }) {
  return (
    <span
      aria-hidden='true'
      className={cn(
        'inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm',
        className
      )}
    >
      <QrCode className='size-5' />
    </span>
  )
}
