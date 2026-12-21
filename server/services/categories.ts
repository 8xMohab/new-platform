import { and, eq, isNotNull, or, sql } from 'drizzle-orm'
import { alias } from 'drizzle-orm/pg-core'
import { fallbackLocale, type SupportedLocale } from '#shared/config/locales'
import type {
  PublicCategory,
  PublicCategoryDetail,
} from '#shared/types/categories'
import { PUBLIC_CATEGORY_PRODUCTS_LIMIT } from '#shared/validation/categories'
import { getDb } from '../db'
import { categories, categoryTranslations } from '../db/schema'
import { localized } from '../utils/localized'
import { listPublicProductsByCategory } from './products'
import { listPublicReviews } from './reviews'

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

export interface GetPublicCategoryInput {
  locale: SupportedLocale
  /** Localized slug of the category. */
  slug: string
}

export async function getPublicCategoryBySlug(
  input: GetPublicCategoryInput,
): Promise<PublicCategoryDetail | null> {
  const active = alias(categoryTranslations, 'category_detail_active')
  const fallback = alias(categoryTranslations, 'category_detail_fallback')

  const [category] = await getDb()
    .select({
      id: categories.id,
      name: localized(active.name, fallback.name, 'name'),
      slug: localized(active.slug, fallback.slug, 'slug'),
      description: localized(
        active.description,
        fallback.description,
        'description',
      ),
      locale:
        sql<SupportedLocale>`coalesce(${active.locale}, ${fallback.locale})`.as(
          'locale',
        ),
    })
    .from(categories)
    .leftJoin(
      active,
      and(
        eq(active.categoryId, categories.id),
        eq(active.locale, input.locale),
      ),
    )
    .leftJoin(
      fallback,
      and(
        eq(fallback.categoryId, categories.id),
        eq(fallback.locale, fallbackLocale),
      ),
    )
    .where(
      and(
        eq(categories.status, true),
        isNotNull(fallback.categoryId),
        or(eq(active.slug, input.slug), eq(fallback.slug, input.slug)),
      ),
    )
    .orderBy(sql`case when ${active.slug} = ${input.slug} then 0 else 1 end`)
    .limit(1)

  if (!category) {
    return null
  }

  const [products, reviews] = await Promise.all([
    listPublicProductsByCategory(
      category.id,
      input.locale,
      PUBLIC_CATEGORY_PRODUCTS_LIMIT,
    ),
    listPublicReviews({
      locale: input.locale,
      category: category.slug,
    }),
  ])

  return {
    ...category,
    products,
    reviews,
  }
}
