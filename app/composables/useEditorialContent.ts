import { useAsyncData, queryCollection } from '#imports'
import type { EditorialCollection } from '#shared/utils/content'
import { contentPathToQueryPath } from '#shared/utils/content'
import type { Ref } from 'vue'

/**
 * Resolves a database content path against a Nuxt Content collection. Returns
 * null when the translation has no linked Markdown or the document is missing,
 * so pages can render the entity without its detailed content.
 */
export function useEditorialContent(
  collection: EditorialCollection,
  contentPath: Ref<string | null | undefined>,
  key: string = collection,
) {
  return useAsyncData(
    () => `${key}:${contentPath.value ?? ''}`,
    () => {
      const path = contentPath.value

      if (!path) {
        return Promise.resolve(null)
      }

      const queryPath = contentPathToQueryPath(path)

      return collection === 'products'
        ? queryCollection('products').path(queryPath).first()
        : queryCollection('reviews').path(queryPath).first()
    },
    { watch: [contentPath] },
  )
}
