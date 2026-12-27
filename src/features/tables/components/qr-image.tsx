import { cn } from '@/lib/utils'
import { useQrDataUrl } from './use-qr-data-url'

interface QrImageProps {
  value: string
  alt: string
  className?: string
}

export function QrImage({ value, alt, className }: QrImageProps) {
  const url = useQrDataUrl(value)
  if (!url)
    return <div className={cn('animate-pulse rounded bg-muted', className)} />
  return <img src={url} alt={alt} className={cn('bg-white', className)} />
}
