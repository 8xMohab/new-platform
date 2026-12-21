import type { SupportedLocale } from '../config/locales'

export type AnnouncementAudience = 'customers' | 'staff' | 'all'

export interface AnnouncementTranslation {
  locale: SupportedLocale
  title: string
  description: string
  ctaLabel: string
}

/** Announcement content resolved for a recipient's active locale. */
export interface AnnouncementContent {
  announcementId: string
  title: string
  description: string
  ctaLabel: string | null
  ctaUrl: string | null
  /** Locale of the translation that was actually resolved. */
  locale: SupportedLocale
}

export interface AdminAnnouncement {
  id: string
  audience: AnnouncementAudience
  ctaUrl: string | null
  recipientCount: number
  createdAt: string
  translations: AnnouncementTranslation[]
}
