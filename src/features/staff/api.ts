import { apiClient } from '@/lib/api/client'
import {
  staffListSchema,
  type AddStaffFormValues,
  type StaffMember,
} from './schemas'

export async function fetchStaff(): Promise<StaffMember[]> {
  const { data } = await apiClient.get('/staff')
  return staffListSchema.parse(data)
}

export async function createStaff(input: AddStaffFormValues): Promise<void> {
  await apiClient.post('/staff', {
    name: input.name.trim(),
    email: input.email.trim(),
    password: input.password,
  })
}

export async function setStaffActive(
  id: string,
  active: boolean
): Promise<void> {
  await apiClient.patch(`/staff/${id}/active`, { active })
}
