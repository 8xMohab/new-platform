import { and, count, desc, eq, inArray } from 'drizzle-orm'
import type { NotificationType } from '#shared/config/notifications'
import type { SupportedLocale } from '#shared/config/locales'
import type { AnnouncementContent } from '#shared/types/announcements'
import type { UserNotification } from '#shared/types/notifications'
import { pickTranslation } from '#shared/utils/translation'
import { getDb } from '../db'
import {
  announcementTranslations,
  announcements,
  notifications,
} from '../db/schema'

export const USER_NOTIFICATIONS_LIMIT = 50

export interface CreateNotificationInput {
  userId: string
  type: NotificationType
  data?: Record<string, unknown>
}

/** Accepts the database client or an open transaction. */
type NotificationWriter = Pick<ReturnType<typeof getDb>, 'insert'>

/**
 * Writes an in-app notification. Call it with the surrounding transaction when
 * the notification must succeed or fail with the business operation.
 */
export async function createNotification(
  writer: NotificationWriter,
  input: CreateNotificationInput,
): Promise<void> {
  await writer.insert(notifications).values({
    userId: input.userId,
    type: input.type,
    data: input.data ?? {},
  })
}

/** Resolves announcement content for rows of type `announcement`. */
async function loadAnnouncementContent(
  rows: { type: string; data: Record<string, unknown> }[],
  locale: SupportedLocale,
): Promise<Map<string, AnnouncementContent>> {
  const resolved = new Map<string, AnnouncementContent>()
  const announcementIds = [
    ...new Set(
      rows
        .filter((row) => row.type === 'announcement')
        .map((row) => row.data.announcementId)
        .filter((value): value is string => typeof value === 'string'),
    ),
  ]

  if (announcementIds.length === 0) {
    return resolved
  }

  const db = getDb()
  const [announcementRows, translationRows] = await Promise.all([
    db
      .select({ id: announcements.id, ctaUrl: announcements.ctaUrl })
      .from(announcements)
      .where(inArray(announcements.id, announcementIds)),
    db
      .select({
        announcementId: announcementTranslations.announcementId,
        locale: announcementTranslations.locale,
        title: announcementTranslations.title,
        description: announcementTranslations.description,
        ctaLabel: announcementTranslations.ctaLabel,
      })
      .from(announcementTranslations)
      .where(inArray(announcementTranslations.announcementId, announcementIds)),
  ])

  const ctaUrlById = new Map(
    announcementRows.map((row) => [row.id, row.ctaUrl] as const),
  )

  for (const announcementId of announcementIds) {
    const translation = pickTranslation(
      translationRows
        .filter((row) => row.announcementId === announcementId)
        .map((row) => ({
          ...row,
          locale: row.locale as SupportedLocale,
        })),
      locale,
    )

    if (!translation) {
      continue
    }

    resolved.set(announcementId, {
      announcementId,
      title: translation.title,
      description: translation.description,
      ctaLabel: translation.ctaLabel,
      ctaUrl: ctaUrlById.get(announcementId) ?? null,
      locale: translation.locale as SupportedLocale,
    })
  }

  return resolved
}

export async function listUserNotifications(
  userId: string,
  locale: SupportedLocale,
  limit = USER_NOTIFICATIONS_LIMIT,
): Promise<UserNotification[]> {
  const rows = await getDb()
    .select({
      id: notifications.id,
      type: notifications.type,
      data: notifications.data,
      seen: notifications.seen,
      createdAt: notifications.createdAt,
    })
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt), desc(notifications.id))
    .limit(limit)

  const announcementContent = await loadAnnouncementContent(rows, locale)

  return rows.map((row) => ({
    ...row,
    createdAt: row.createdAt.toISOString(),
    announcement:
      row.type === 'announcement' && typeof row.data.announcementId === 'string'
        ? (announcementContent.get(row.data.announcementId) ?? null)
        : null,
  }))
}

export async function countUnseenNotifications(
  userId: string,
): Promise<number> {
  const [row] = await getDb()
    .select({ value: count().mapWith(Number) })
    .from(notifications)
    .where(and(eq(notifications.userId, userId), eq(notifications.seen, false)))

  return row?.value ?? 0
}

/** Marks one of the user's notifications as seen; other users get a 404. */
export async function markNotificationSeen(
  userId: string,
  notificationId: string,
): Promise<void> {
  const [updated] = await getDb()
    .update(notifications)
    .set({ seen: true })
    .where(
      and(
        eq(notifications.id, notificationId),
        eq(notifications.userId, userId),
      ),
    )
    .returning({ id: notifications.id })

  if (!updated) {
    throwApiError(404, 'NOTIFICATIONS_NOT_FOUND')
  }
}

/** Marks every unseen notification of the user as seen; returns the count. */
export async function markAllNotificationsSeen(
  userId: string,
): Promise<number> {
  const updated = await getDb()
    .update(notifications)
    .set({ seen: true })
    .where(and(eq(notifications.userId, userId), eq(notifications.seen, false)))
    .returning({ id: notifications.id })

  return updated.length
}
