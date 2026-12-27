import { z } from 'zod'

/**
 * Variables d'environnement du front, validées au démarrage.
 * Une variable manquante ou invalide fait échouer l'app tout de suite,
 * avec un message clair, plutôt que de produire des erreurs obscures plus tard.
 */
const envSchema = z.object({
  VITE_API_URL: z.url({ error: 'VITE_API_URL doit être une URL valide' }),
  // Adresse publique du site, écrite dans les QR codes. Facultatif : par défaut, l'adresse actuelle.
  VITE_PUBLIC_URL: z
    .url({ error: 'VITE_PUBLIC_URL doit être une URL valide' })
    .optional(),
  // Contact pour souscrire un abonnement (paiement manuel en V1). Facultatif.
  VITE_SUPPORT_WHATSAPP: z
    .string()
    .regex(
      /^\d{8,15}$/,
      'VITE_SUPPORT_WHATSAPP : chiffres uniquement, avec l’indicatif (ex. 22670000000)'
    )
    .optional(),
  VITE_SUPPORT_EMAIL: z
    .email({ error: 'VITE_SUPPORT_EMAIL doit être un email valide' })
    .optional(),
})

const parsed = envSchema.safeParse(import.meta.env)

if (!parsed.success) {
  throw new Error(
    `Configuration invalide :\n${z.prettifyError(parsed.error)}\nVérifie ton fichier .env (voir .env.example).`
  )
}

// Sans slash final, pour construire les URLs de façon prévisible
const apiUrl = parsed.data.VITE_API_URL.replace(/\/+$/, '')

export const env = {
  apiUrl,
  publicUrl: parsed.data.VITE_PUBLIC_URL?.replace(/\/+$/, ''),
  support: {
    whatsapp: parsed.data.VITE_SUPPORT_WHATSAPP,
    email: parsed.data.VITE_SUPPORT_EMAIL,
  },
  // http -> ws, https -> wss
  wsUrl: `${apiUrl.replace(/^http/, 'ws')}/ws`,
}
