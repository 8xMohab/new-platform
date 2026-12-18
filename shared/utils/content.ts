import { supportedLocales } from '../config/locales'

/** Collections that hold long-form editorial Markdown content. */
export const editorialCollections = ['products', 'reviews'] as const

export type EditorialCollection = (typeof editorialCollections)[number]

export interface ParsedContentPath {
  collection: EditorialCollection
  entityId: string
  locale: string
}

/**
 * Builds the conventional content path for an entity translation. Directories
 * use the stable entity ID, never the localized slug.
 */
export function buildContentPath(
  collection: EditorialCollection,
  entityId: string,
  locale: string,
): string {
  return `${collection}/${entityId}/${locale}.md`
}

/**
 * Converts a database content path (`products/<id>/en.md`) into the route path
 * Nuxt Content uses for queries (`/products/<id>/en`).
 */
export function contentPathToQueryPath(contentPath: string): string {
  const normalized = contentPath
    .trim()
    .replace(/^\/+/, '')
    .replace(/\.md$/i, '')

  return `/${normalized}`
}

/** Parses and validates a stored content path, or returns null when invalid. */
export function parseContentPath(
  contentPath: string,
): ParsedContentPath | null {
  const match =
    /^(products|reviews)\/([A-Za-z0-9_-]+)\/([A-Za-z]{2,5})\.md$/.exec(
      contentPath.trim(),
    )

  if (!match) {
    return null
  }

  const collection = match[1] as EditorialCollection
  const entityId = match[2]
  const locale = match[3]

  if (
    !entityId ||
    !locale ||
    !supportedLocales.some((supported) => supported.code === locale)
  ) {
    return null
  }

  return { collection, entityId, locale }
}
