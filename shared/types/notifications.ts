import type { AnnouncementContent } from './announcements'

export interface UserNotification {
  id: string
  type: string
  data: Record<string, unknown>
  seen: boolean
  createdAt: string
  /** Resolved announcement content for `announcement` notifications. */
  announcement: AnnouncementContent | null
}
