import { env } from '@/config/env'
import { createPortal } from 'react-dom'
import { tableQrUrl } from '../mappers'
import { type RestaurantTable } from '../schemas'
import { QrImage } from './qr-image'

interface PrintSheetProps {
  restaurantName: string
  tables: RestaurantTable[]
}

/**
 * Planche de QR codes, visible uniquement à l'impression.
 * Elle est montée hors de l'application (dans <body>) : le CSS d'impression
 * masque #root et ne laisse que cette planche.
 */
export function PrintSheet({ restaurantName, tables }: PrintSheetProps) {
  const baseUrl = env.publicUrl ?? window.location.origin

  return createPortal(
    <div id='print-sheet' className='hidden print:block'>
      <div className='grid grid-cols-2 gap-6'>
        {tables.map((table) => (
          <div
            key={table.id}
            className='flex break-inside-avoid flex-col items-center gap-2 rounded-2xl border-2 border-black p-6 text-center text-black'
          >
            <p className='text-lg font-semibold'>{restaurantName}</p>
            <QrImage
              value={tableQrUrl(baseUrl, table.qrToken)}
              alt={`QR code ${table.number}`}
              className='size-56'
            />
            <p className='text-3xl font-bold'>{table.number}</p>
            <p className='text-sm'>Scannez pour voir le menu et commander</p>
          </div>
        ))}
      </div>
    </div>,
    document.body
  )
}
