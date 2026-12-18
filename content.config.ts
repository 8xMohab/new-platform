import { defineCollection, defineContentConfig } from '@nuxt/content'

/**
 * Long-form editorial content lives in Markdown files under `content/`.
 * Directories are named after stable entity IDs, never slugs, so changing a
 * slug never moves a file.
 */
export default defineContentConfig({
  collections: {
    products: defineCollection({
      type: 'page',
      source: 'products/**/*.md',
    }),
    reviews: defineCollection({
      type: 'page',
      source: 'reviews/**/*.md',
    }),
  },
})
