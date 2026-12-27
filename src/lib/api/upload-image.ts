import { z } from 'zod'
import { apiClient } from './client'

const imageResponseSchema = z.object({ url: z.string() })

/** Envoie une image (logo, photo de plat…) et renvoie son adresse publique. Réservé au propriétaire. */
export async function uploadImage(file: File): Promise<string> {
  const form = new FormData()
  form.append('file', file)
  const { data } = await apiClient.post('/images', form)
  return imageResponseSchema.parse(data).url
}
