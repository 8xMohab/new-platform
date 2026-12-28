import type { PublicProductPage } from '#shared/types/products'
import { DEFAULT_PRODUCTS_PAGE_SIZE } from '#shared/validation/products'

/**
 * Public product feed for the catalogue page. The first page is fetched with
 * `useLazyFetch` so SSR prefetches it without blocking client navigation;
 * further pages are appended as the user scrolls.
 */
export function usePublicProducts() {
  const { locale } = useI18n()

  const {
    data: firstPage,
    pending: loadingFirstPage,
    error: firstPageError,
    refresh,
  } = useLazyFetch('/api/products', {
    query: { locale, limit: DEFAULT_PRODUCTS_PAGE_SIZE },
  })

  const morePages = ref<PublicProductPage[]>([])
  const loadingMore = ref(false)
  const loadMoreFailed = ref(false)

  const items = computed(() => [
    ...(firstPage.value?.items ?? []),
    ...morePages.value.flatMap((page) => page.items),
  ])

  const nextCursor = computed(() => {
    const lastPage = morePages.value.at(-1) ?? firstPage.value

    // The last page's own cursor wins even when it is null. Chaining with `??`
    // would fall back to the first page's cursor and reload the final page
    // forever once the list is exhausted.
    return lastPage ? lastPage.nextCursor : null
  })

  const hasMore = computed(() => nextCursor.value !== null)

  // Pages already appended belong to the previous language. The first page is
  // refetched automatically because the locale is part of the query.
  watch(locale, () => {
    morePages.value = []
    loadMoreFailed.value = false
  })

  async function loadMore() {
    // `loadingMore` makes this single-flight on its own, so a scroll event and
    // a retry click can never request the same page twice.
    if (!hasMore.value || loadingFirstPage.value || loadingMore.value) {
      return
    }

    const requestLocale = locale.value
    loadingMore.value = true
    loadMoreFailed.value = false

    try {
      const page = await $fetch('/api/products', {
        query: {
          locale: requestLocale,
          limit: DEFAULT_PRODUCTS_PAGE_SIZE,
          cursor: nextCursor.value ?? undefined,
        },
      })

      // Ignore a response that arrives after the user switched language.
      if (requestLocale === locale.value) {
        morePages.value = [...morePages.value, page]
      }
    } catch {
      loadMoreFailed.value = true
    } finally {
      loadingMore.value = false
    }
  }

  function retry() {
    loadMoreFailed.value = false

    return items.value.length === 0 ? refresh() : loadMore()
  }

  return {
    items,
    hasMore,
    loadingFirstPage,
    firstPageError,
    loadingMore,
    loadMoreFailed,
    isEmpty: computed(
      () =>
        !loadingFirstPage.value &&
        !firstPageError.value &&
        items.value.length === 0,
    ),
    loadMore,
    retry,
  }
}
