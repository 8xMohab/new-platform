import { eq } from 'drizzle-orm'
import {
  fallbackLocale,
  supportedLocales,
  type SupportedLocale,
} from '#shared/config/locales'
import type { AuthUser } from '#shared/types/auth'
import type {
  AdminSiteControl,
  PublicSiteStatus,
  SaveSiteControlPayload,
  SiteControlTranslation,
  SiteState,
} from '#shared/types/site-control'
import { getDb } from '../db'
import { siteSettingTranslations, siteSettings } from '../db/schema'

const SITE_SETTINGS_ID = 1

const localeOrder = new Map(
  supportedLocales.map(({ code }, index) => [code, index] as const),
)

function sortTranslations(
  translations: SiteControlTranslation[],
): SiteControlTranslation[] {
  return translations.sort(
    (first, second) =>
      (localeOrder.get(first.locale) ?? Number.MAX_SAFE_INTEGER) -
      (localeOrder.get(second.locale) ?? Number.MAX_SAFE_INTEGER),
  )
}

async function ensureSiteSettingsRow(): Promise<void> {
  await getDb()
    .insert(siteSettings)
    .values({ id: SITE_SETTINGS_ID })
    .onConflictDoNothing()
}

function normalizeTranslations(
  translations: SiteControlTranslation[],
): SiteControlTranslation[] {
  return sortTranslations(
    translations
      .map((translation) => ({
        locale: translation.locale,
        message: translation.message.trim(),
      }))
      .filter((translation) => translation.message.length > 0),
  )
}

/** Returns the current public site state only, for API gating. */
export async function getSiteState(): Promise<SiteState> {
  const db = getDb()
  const [row] = await db
    .select({ state: siteSettings.state })
    .from(siteSettings)
    .where(eq(siteSettings.id, SITE_SETTINGS_ID))
    .limit(1)

  if (row) {
    return row.state
  }

  await ensureSiteSettingsRow()

  return 'live'
}

export async function getPublicSiteStatus(
  locale: SupportedLocale,
): Promise<PublicSiteStatus> {
  const db = getDb()
  let [row] = await db
    .select({
      state: siteSettings.state,
      ribbonEnabled: siteSettings.ribbonEnabled,
    })
    .from(siteSettings)
    .where(eq(siteSettings.id, SITE_SETTINGS_ID))
    .limit(1)

  if (!row) {
    await ensureSiteSettingsRow()
    row = { state: 'live', ribbonEnabled: false }
  }

  let message: string | null = null

  if (row.ribbonEnabled) {
    const translations = await db
      .select({
        locale: siteSettingTranslations.locale,
        message: siteSettingTranslations.ribbonMessage,
      })
      .from(siteSettingTranslations)
      .where(eq(siteSettingTranslations.siteSettingId, SITE_SETTINGS_ID))

    const messages = new Map(
      translations.map(
        (translation) => [translation.locale, translation.message] as const,
      ),
    )

    message = messages.get(locale) ?? messages.get(fallbackLocale) ?? null
  }

  return {
    state: row.state,
    ribbon: {
      enabled: row.ribbonEnabled,
      message,
    },
  }
}

export async function getAdminSiteControl(): Promise<AdminSiteControl> {
  const db = getDb()
  let [row] = await db
    .select({
      state: siteSettings.state,
      ribbonEnabled: siteSettings.ribbonEnabled,
      updatedAt: siteSettings.updatedAt,
    })
    .from(siteSettings)
    .where(eq(siteSettings.id, SITE_SETTINGS_ID))
    .limit(1)

  if (!row) {
    await ensureSiteSettingsRow()
    row = {
      state: 'live',
      ribbonEnabled: false,
      updatedAt: new Date(),
    }
  }

  const translationRows = await db
    .select({
      locale: siteSettingTranslations.locale,
      message: siteSettingTranslations.ribbonMessage,
    })
    .from(siteSettingTranslations)
    .where(eq(siteSettingTranslations.siteSettingId, SITE_SETTINGS_ID))

  return {
    state: row.state,
    ribbonEnabled: row.ribbonEnabled,
    translations: sortTranslations(
      translationRows.map((translation) => ({
        locale: translation.locale as SupportedLocale,
        message: translation.message,
      })),
    ),
    updatedAt: row.updatedAt.toISOString(),
  }
}

export async function updateSiteControl(
  actor: AuthUser,
  input: SaveSiteControlPayload,
): Promise<AdminSiteControl> {
  const db = getDb()
  await ensureSiteSettingsRow()

  const translations = normalizeTranslations(input.translations)

  return db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ id: siteSettings.id })
      .from(siteSettings)
      .where(eq(siteSettings.id, SITE_SETTINGS_ID))
      .limit(1)
      .for('update')

    if (!existing) {
      await tx
        .insert(siteSettings)
        .values({ id: SITE_SETTINGS_ID })
        .onConflictDoNothing()
    }

    const updatedAt = new Date()

    await tx
      .update(siteSettings)
      .set({
        state: input.state,
        ribbonEnabled: input.ribbonEnabled,
        updatedBy: actor.id,
        updatedAt,
      })
      .where(eq(siteSettings.id, SITE_SETTINGS_ID))

    await tx
      .delete(siteSettingTranslations)
      .where(eq(siteSettingTranslations.siteSettingId, SITE_SETTINGS_ID))

    if (translations.length > 0) {
      await tx.insert(siteSettingTranslations).values(
        translations.map((translation) => ({
          siteSettingId: SITE_SETTINGS_ID,
          locale: translation.locale,
          ribbonMessage: translation.message,
        })),
      )
    }

    return {
      state: input.state,
      ribbonEnabled: input.ribbonEnabled,
      translations,
      updatedAt: updatedAt.toISOString(),
    }
  })
}
