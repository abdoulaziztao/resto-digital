import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

/** Génère l'image (PNG en data URL) d'un QR code. Renvoie null pendant le calcul. */
export function useQrDataUrl(value: string, width = 512): string | null {
  const [dataUrl, setDataUrl] = useState<{ value: string; url: string } | null>(
    null
  )

  useEffect(() => {
    let cancelled = false
    QRCode.toDataURL(value, { width, margin: 1, errorCorrectionLevel: 'M' })
      .then((url) => !cancelled && setDataUrl({ value, url }))
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [value, width])

  // On ignore un résultat périmé (valeur changée entre-temps)
  return dataUrl?.value === value ? dataUrl.url : null
}
