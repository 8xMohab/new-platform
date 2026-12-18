interface InfiniteScrollOptions {
  sentinel: MaybeRefOrGetter<HTMLElement | null>
  canLoad: () => boolean
  onLoadMore: () => Promise<unknown>
  /** Distance in pixels below the viewport at which the next page loads. */
  rootMargin?: number
}

/**
 * Loads the next page whenever the sentinel element approaches the viewport.
 * The first page is expected to come from `useFetch` so it is server-rendered;
 * this composable only appends the following pages on the client.
 */
export function useInfiniteScroll(options: InfiniteScrollOptions) {
  const rootMargin = options.rootMargin ?? 600
  const loading = ref(false)

  function isNearViewport() {
    const element = toValue(options.sentinel)

    return (
      !!element &&
      element.getBoundingClientRect().top < window.innerHeight + rootMargin
    )
  }

  async function load() {
    if (loading.value || !options.canLoad()) {
      return
    }

    loading.value = true
    let succeeded = true

    try {
      await options.onLoadMore()
    } catch {
      succeeded = false
    } finally {
      loading.value = false
    }

    if (!succeeded) {
      return
    }

    await nextTick()

    // The observer only reports visibility changes, so a short page would stop
    // loading while the sentinel is still in view. Keep going until the
    // sentinel is pushed out of the loading margin or there is nothing left.
    if (isNearViewport()) {
      await load()
    }
  }

  let observer: IntersectionObserver | undefined

  onMounted(() => {
    observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          load()
        }
      },
      { rootMargin: `0px 0px ${rootMargin}px 0px` },
    )

    watch(
      () => toValue(options.sentinel),
      (element) => {
        observer?.disconnect()

        if (element) {
          observer?.observe(element)
        }
      },
      { immediate: true },
    )
  })

  onBeforeUnmount(() => observer?.disconnect())
}
