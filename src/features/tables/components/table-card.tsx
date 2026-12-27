import {
  Download,
  MoreVertical,
  Printer,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { type RestaurantTable } from '../schemas'
import { QrImage } from './qr-image'
import { useQrDataUrl } from './use-qr-data-url'

interface TableCardProps {
  table: RestaurantTable
  qrUrl: string
  onPrint: (table: RestaurantTable) => void
  onToggleActive: (table: RestaurantTable, active: boolean) => void
  onRegenerate: (table: RestaurantTable) => void
  onDelete: (table: RestaurantTable) => void
}

export function TableCard({
  table,
  qrUrl,
  onPrint,
  onToggleActive,
  onRegenerate,
  onDelete,
}: TableCardProps) {
  const downloadUrl = useQrDataUrl(qrUrl, 1024)
  const inactive = table.active === false

  return (
    <Card
      className='items-center gap-3 p-4'
      data-testid={`table-${table.number}`}
    >
      <div className='flex w-full items-center justify-between gap-2'>
        <p className='truncate text-lg font-semibold'>{table.number}</p>
        {inactive && <Badge variant='secondary'>Désactivée</Badge>}
      </div>

      <QrImage
        value={qrUrl}
        alt={`QR code ${table.number}`}
        className={cn('size-32 rounded-lg border', inactive && 'opacity-40')}
      />

      <div className='flex w-full items-center gap-2'>
        <Button
          variant='outline'
          size='sm'
          className='flex-1'
          onClick={() => onPrint(table)}
        >
          <Printer /> Imprimer
        </Button>
        {downloadUrl && (
          <Button variant='outline' size='icon' className='size-8' asChild>
            <a
              href={downloadUrl}
              download={`qr-${table.number}.png`}
              aria-label={`Télécharger le QR code ${table.number}`}
            >
              <Download />
            </a>
          </Button>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant='ghost'
              size='icon'
              className='size-8'
              aria-label={`Autres actions pour ${table.number}`}
            >
              <MoreVertical />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end'>
            {table.active !== undefined && (
              <DropdownMenuItem
                onClick={() => onToggleActive(table, !table.active)}
              >
                {table.active ? 'Désactiver la table' : 'Réactiver la table'}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={() => onRegenerate(table)}>
              <RefreshCw /> Nouveau QR code
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant='destructive'
              onClick={() => onDelete(table)}
            >
              <Trash2 /> Supprimer
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Card>
  )
}
