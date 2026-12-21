export interface NotificationTypeDefinition {
  icon: string
  /** Localized app path to open from the notification, or null when none. */
  to: string | null
}

/**
 * Known in-app notification types. The type and its structured `data` are
 * stored in the database; the client renders the localized text from these
 * definitions and the message files.
 */
export const notificationTypes = {
  'claim.created': {
    icon: 'i-lucide-badge-check',
    to: '/account',
  },
  announcement: {
    icon: 'i-lucide-megaphone',
    to: null,
  },
} satisfies Record<string, NotificationTypeDefinition>

export type NotificationType = keyof typeof notificationTypes

export function getNotificationType(
  type: string,
): NotificationTypeDefinition | null {
  return notificationTypes[type as NotificationType] ?? null
}
