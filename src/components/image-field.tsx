import { useRef, useState } from 'react'
import { ImagePlus, Loader2, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { ACCEPTED_IMAGE_TYPES, validateImageFile } from '@/lib/images'
import { Button } from '@/components/ui/button'

interface ImageFieldProps {
  /** URL de l'image actuelle, chaîne vide s'il n'y en a pas. */
  value: string
  onChange: (url: string) => void
  /** Envoie le fichier au serveur et renvoie l'URL publique. */
  upload: (file: File) => Promise<string>
  label?: string
}

/** Champ photo réutilisable : vérifie le fichier, l'envoie, affiche l'aperçu. */
export function ImageField({
  value,
  onChange,
  upload,
  label = 'Photo',
}: ImageFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)

  async function handleFile(file: File | undefined) {
    if (!file) return
    const problem = validateImageFile(file)
    if (problem) {
      toast.error(problem)
      return
    }
    setIsUploading(true)
    try {
      onChange(await upload(file))
    } catch {
      // le message d'erreur est déjà affiché par le gestionnaire global
    } finally {
      setIsUploading(false)
      if (inputRef.current) inputRef.current.value = '' // permet de re-choisir le même fichier
    }
  }

  return (
    <div className='space-y-2'>
      <span className='text-sm leading-none font-medium'>{label}</span>
      <div className='flex items-center gap-3'>
        {value ? (
          <img
            src={value}
            alt='Aperçu'
            className='size-20 rounded-lg border object-cover'
          />
        ) : (
          <div className='flex size-20 items-center justify-center rounded-lg border border-dashed text-muted-foreground'>
            <ImagePlus className='size-6' />
          </div>
        )}
        <div className='flex flex-col items-start gap-1.5'>
          <Button
            type='button'
            variant='outline'
            size='sm'
            disabled={isUploading}
            onClick={() => inputRef.current?.click()}
          >
            {isUploading && <Loader2 className='animate-spin' />}
            {value ? 'Changer la photo' : 'Ajouter une photo'}
          </Button>
          {value && (
            <Button
              type='button'
              variant='ghost'
              size='sm'
              className='text-muted-foreground'
              disabled={isUploading}
              onClick={() => onChange('')}
            >
              <Trash2 /> Retirer
            </Button>
          )}
          <p className='text-xs text-muted-foreground'>
            JPEG ou PNG, 2 Mo maximum
          </p>
        </div>
      </div>
      <input
        ref={inputRef}
        type='file'
        accept={ACCEPTED_IMAGE_TYPES.join(',')}
        className='sr-only'
        aria-label={label}
        onChange={(event) => void handleFile(event.target.files?.[0])}
      />
    </div>
  )
}
