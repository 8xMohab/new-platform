import { and, desc, eq, inArray } from 'drizzle-orm'
import { supportedLocales, type SupportedLocale } from '#shared/config/locales'
import type { AuthUser } from '#shared/types/auth'
import type {
  AdminAnnouncement,
  AnnouncementAudience,
  AnnouncementTranslation,
} from '#shared/types/announcements'
import { getDb } from '../db'
import {
  announcementTranslations,
  announcements,
  notifications,
  users,
} from '../db/schema'

export interface SaveAdminAnnouncementInput {
  audience: AnnouncementAudience
  ctaUrl?: string | null
  translations: AnnouncementTranslation[]
}

/** Keeps a single multi-row insert well below PostgreSQL's parameter limit. */
const NOTIFICATION_INSERT_CHUNK = 500

const localeOrder = new Map(
  supportedLocales.map(({ code }, index) => [code, index] as const),
)

function normalizeCtaUrl(value: string | null | undefined): string | null {
  const trimmed = value?.trim()

  return trimmed ? trimmed : null
}

function sortTranslations(
  translations: AnnouncementTranslation[],
): AnnouncementTranslation[] {
  return translations.sort(
    (first, second) =>
      (localeOrder.get(first.locale) ?? Number.MAX_SAFE_INTEGER) -
      (localeOrder.get(second.locale) ?? Number.MAX_SAFE_INTEGER),
  )
}

export async function listAdminAnnouncements(): Promise<AdminAnnouncement[]> {
  const db = getDb()
  const rows = await db
    .select()
    .from(announcements)
    .orderBy(desc(announcements.createdAt), desc(announcements.id))

  if (rows.length === 0) {
    return []
  }

  const translationRows = await db
    .select()
    .from(announcementTranslations)
    .where(
      inArray(
        announcementTranslations.announcementId,
        rows.map((row) => row.id),
      ),
    )

  const translationsById = new Map<string, AnnouncementTranslation[]>()

  for (const translation of translationRows) {
    const list = translationsById.get(translation.announcementId) ?? []
    list.push({
      locale: translation.locale as SupportedLocale,
      title: translation.title,
      description: translation.description,
      ctaLabel: translation.ctaLabel ?? '',
    })
    translationsById.set(translation.announcementId, list)
  }

  return rows.map((row) => ({
    id: row.id,
    audience: row.audience,
    ctaUrl: row.ctaUrl,
    recipientCount: row.recipientCount,
    createdAt: row.createdAt.toISOString(),
    translations: sortTranslations(translationsById.get(row.id) ?? []),
  }))
}

export async function createAdminAnnouncement(
  actor: AuthUser,
  input: SaveAdminAnnouncementInput,
): Promise<{ id: string; recipients: number }> {
  return getDb().transaction(async (tx) => {
    const [created] = await tx
      .insert(announcements)
      .values({
        createdBy: actor.id,
        audience: input.audience,
        ctaUrl: normalizeCtaUrl(input.ctaUrl),
      })
      .returning({ id: announcements.id })

    const announcementId = created!.id

    await tx.insert(announcementTranslations).values(
      input.translations.map((translation) => ({
        announcementId,
        locale: translation.locale,
        title: translation.title,
        description: translation.description,
        ctaLabel: translation.ctaLabel || null,
      })),
    )

    const recipients = await tx
      .select({ id: users.id })
      .from(users)
      .where(
        and(
          eq(users.status, 'active'),
          input.audience === 'customers'
            ? eq(users.staff, false)
            : input.audience === 'staff'
              ? eq(users.staff, true)
              : undefined,
        ),
      )

    for (
      let offset = 0;
      offset < recipients.length;
      offset += NOTIFICATION_INSERT_CHUNK
    ) {
      await tx.insert(notifications).values(
        recipients
          .slice(offset, offset + NOTIFICATION_INSERT_CHUNK)
          .map((recipient) => ({
            userId: recipient.id,
            type: 'announcement',
            data: { announcementId },
          })),
      )
    }

    await tx
      .update(announcements)
      .set({ recipientCount: recipients.length })
      .where(eq(announcements.id, announcementId))

    return { id: announcementId, recipients: recipients.length }
  })
}
