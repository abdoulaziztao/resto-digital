import { type Me } from '@/features/auth/schemas'
import { type RestaurantFormValues } from './schemas'

/** Valeurs de départ du formulaire, à partir du restaurant renvoyé par /api/me. */
export function toRestaurantFormValues(
  restaurant: NonNullable<Me['restaurant']>
): RestaurantFormValues {
  return {
    name: restaurant.name,
    phone: restaurant.phone ?? '',
    city: restaurant.city ?? '',
    district: restaurant.district ?? '',
    address: restaurant.address ?? '',
    description: restaurant.description ?? '',
    logo: restaurant.logo ?? '',
    coverImage: restaurant.coverImage ?? '',
  }
}

const orNull = (value: string) => {
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

/**
 * Corps de PUT /api/my-restaurant. Le backend remplace tous les champs :
 * on les envoie donc tous, un champ vidé étant envoyé à null.
 */
export function toUpdateRestaurantRequest(values: RestaurantFormValues) {
  return {
    name: values.name.trim(),
    phone: orNull(values.phone),
    city: orNull(values.city),
    district: orNull(values.district),
    address: orNull(values.address),
    description: orNull(values.description),
    logo: orNull(values.logo),
    coverImage: orNull(values.coverImage),
  }
}

/** Adresse de la page « à emporter » de ce restaurant (sans table). */
export function takeawayUrl(baseUrl: string, restaurantId: string): string {
  return `${baseUrl.replace(/\/+$/, '')}/r/${restaurantId}`
}
