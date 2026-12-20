import { and, eq, isNotNull, sql } from 'drizzle-orm'
import { alias } from 'drizzle-orm/pg-core'
import { fallbackLocale, type SupportedLocale } from '#shared/config/locales'
import type { PublicCategory } from '#shared/types/categories'
import { getDb } from '../db'
import { categories, categoryTranslations } from '../db/schema'
import { localized } from '../utils/localized'

export async function listPublicCategories(
  locale: SupportedLocale,
): Promise<PublicCategory[]> {
  const active = alias(categoryTranslations, 'category_translation_active')
  const fallback = alias(categoryTranslations, 'category_translation_fallback')

  const rows = await getDb()
    .select({
      id: categories.id,
      name: localized(active.name, fallback.name, 'name'),
      slug: localized(active.slug, fallback.slug, 'slug'),
      locale:
        sql<SupportedLocale>`coalesce(${active.locale}, ${fallback.locale})`.as(
          'locale',
        ),
    })
    .from(categories)
    .leftJoin(
      active,
      and(eq(active.categoryId, categories.id), eq(active.locale, locale)),
    )
    .leftJoin(
      fallback,
      and(
        eq(fallback.categoryId, categories.id),
        eq(fallback.locale, fallbackLocale),
      ),
    )
    .where(and(eq(categories.status, true), isNotNull(fallback.categoryId)))

  const collator = new Intl.Collator(locale)

  return rows.sort((first, second) => collator.compare(first.name, second.name))
}
