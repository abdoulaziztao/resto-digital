/** Règles d'envoi d'images, alignées sur celles du backend (ImageService, multipart 2 Mo). */
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png'] as const

/** Renvoie un message d'erreur lisible, ou null si le fichier est acceptable. */
export function validateImageFile(
  file: Pick<File, 'type' | 'size'>
): string | null {
  if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return 'Format non accepté : choisis une image JPEG ou PNG.'
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return 'Image trop lourde : 2 Mo maximum.'
  }
  return null
}
