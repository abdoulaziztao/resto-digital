import { useState } from 'react'
import { env } from '@/config/env'
import { Check, Copy, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { LocalAddressWarning } from '@/components/local-address-warning'
import { QrImage } from '@/features/tables/components/qr-image'
import { useQrDataUrl } from '@/features/tables/components/use-qr-data-url'
import { takeawayUrl } from '../mappers'

/** Lien et QR code pour commander à emporter, sans être à une table (vitrine, réseaux sociaux, porte). */
export function TakeawayCard({
  restaurantId,
  restaurantName,
}: {
  restaurantId: string
  restaurantName: string
}) {
  const baseUrl = env.publicUrl ?? window.location.origin
  const url = takeawayUrl(baseUrl, restaurantId)
  const downloadUrl = useQrDataUrl(url, 1024)
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // presse-papiers indisponible : l'adresse reste visible et sélectionnable
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Commande à emporter</CardTitle>
        <CardDescription>
          Un lien et un QR code pour commander sans être à une table. Les
          clients scannant le QR d’une table peuvent aussi choisir « À emporter
          ».
        </CardDescription>
      </CardHeader>
      <CardContent>
        <LocalAddressWarning baseUrl={baseUrl} />
        <div className='flex flex-col gap-4 sm:flex-row sm:items-center'>
          <QrImage
            value={url}
            alt={`QR code à emporter ${restaurantName}`}
            className='size-36 shrink-0 rounded-lg border'
          />
          <div className='min-w-0 flex-1 space-y-2'>
            <div className='flex gap-2'>
              <Input
                readOnly
                value={url}
                aria-label='Adresse de commande à emporter'
                onFocus={(e) => e.currentTarget.select()}
              />
              <Button type='button' variant='outline' onClick={copy}>
                {copied ? <Check /> : <Copy />}
                {copied ? 'Copié' : 'Copier'}
              </Button>
            </div>
            {downloadUrl && (
              <Button variant='outline' asChild>
                <a href={downloadUrl} download='qr-a-emporter.png'>
                  <Download /> Télécharger le QR code
                </a>
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
