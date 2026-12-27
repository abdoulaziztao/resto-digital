import { apiClient } from '@/lib/api/client'
import { type toRegisterRequest } from './mappers'
import {
  loginResponseSchema,
  meSchema,
  registerResponseSchema,
  type LoginCredentials,
  type LoginResponse,
  type Me,
  type RegisterResponse,
} from './schemas'

/** Appels HTTP bruts de la feature auth. Aucune logique d'interface ici. */

export async function login(
  credentials: LoginCredentials
): Promise<LoginResponse> {
  const { data } = await apiClient.post('/auth/login', credentials)
  return loginResponseSchema.parse(data)
}

export async function fetchMe(): Promise<Me> {
  const { data } = await apiClient.get('/me')
  return meSchema.parse(data)
}

export async function register(
  request: ReturnType<typeof toRegisterRequest>
): Promise<RegisterResponse> {
  const { data } = await apiClient.post('/auth/register', request)
  return registerResponseSchema.parse(data)
}

export async function verifyEmail(token: string): Promise<void> {
  await apiClient.post('/auth/verify-email', { token })
}

export async function resendVerification(email: string): Promise<void> {
  await apiClient.post('/auth/resend-verification', { email })
}

export async function forgotPassword(email: string): Promise<void> {
  await apiClient.post('/auth/forgot-password', { email })
}

export async function resetPassword(input: {
  token: string
  newPassword: string
}): Promise<void> {
  await apiClient.post('/auth/reset-password', input)
}
