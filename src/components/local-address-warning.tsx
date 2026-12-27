import { TriangleAlert } from 'lucide-react'
import { isLocalAddress } from '@/lib/network'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

/** Prévient avant d'imprimer un QR code que les téléphones ne pourront pas ouvrir. */
export function LocalAddressWarning({ baseUrl }: { baseUrl: string }) {
  if (!isLocalAddress(baseUrl)) return null
  return (
    <Alert className='mb-4'>
      <TriangleAlert />
      <AlertTitle>Adresse de test</AlertTitle>
      <AlertDescription>
        <p>
          Les QR codes pointent vers <strong>{baseUrl}</strong>, une adresse que
          les téléphones de tes clients ne peuvent pas ouvrir. N’imprime pas
          encore : une fois le site en ligne, renseigne son adresse dans{' '}
          <code>VITE_PUBLIC_URL</code>.
        </p>
      </AlertDescription>
    </Alert>
  )
}
