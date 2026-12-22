import type { AuthRole } from './auth'

export interface UserProfile {
  id: string
  staff: boolean
  isRoot: boolean
  status: 'active' | 'suspended' | 'disabled'
  registrationStatus: 'provisional' | 'registered'
  fullName: string | null
  jobTitle: string | null
  email: string | null
  emailVerified: boolean
  phone: string | null
  phoneVerified: boolean
  availablePoints: number
  role: AuthRole | null
  avatarMediaId: string | null
  avatarUrl: string | null
  avatarAlt: string | null
  createdAt: string
  updatedAt: string
}
