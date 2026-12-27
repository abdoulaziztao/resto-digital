import { type RegisterFormValues } from './schemas'

/** Corps de POST /api/auth/register : les champs facultatifs vides ne sont pas envoyés. */
export function toRegisterRequest(values: RegisterFormValues) {
  const city = values.city.trim()
  const phone = values.phone.trim()
  return {
    restaurantName: values.restaurantName.trim(),
    ownerName: values.ownerName.trim(),
    email: values.email.trim(),
    password: values.password,
    ...(city ? { city } : {}),
    ...(phone ? { phone } : {}),
  }
}
