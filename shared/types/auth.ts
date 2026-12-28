import type { Permission } from '../permissions'

export interface AuthRole {
  id: string
  label: string
  level: number
}

export interface AuthUser {
  id: string
  staff: boolean
  isRoot: boolean
  status: 'active' | 'suspended' | 'disabled'
  registrationStatus: 'provisional' | 'registered'
  fullName: string | null
  email: string | null
  phone: string | null
  avatarUrl: string | null
  avatarAlt: string | null
  availablePoints: number
  authVersion: number
  role: AuthRole | null
  permissions: Permission[]
}

export type LoginChannel = 'email' | 'phone'

export interface ParsedLoginIdentifier {
  channel: LoginChannel
  identifier: string
}
