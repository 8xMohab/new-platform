import type { AdminResourcePaginationRange } from '~/types/admin-resource'
import { DEFAULT_PAGE_LIMIT } from '#shared/validation/pagination'

export function useAdminResourcePagination(initialLimit = DEFAULT_PAGE_LIMIT) {
  const offset = ref(0)
  const limit = ref(initialLimit)

  function reset() {
    offset.value = 0
  }

  function updateRange(range: AdminResourcePaginationRange) {
    offset.value = Math.max(0, Math.trunc(range.offset))
    limit.value = Math.max(1, Math.trunc(range.limit))
  }

  return {
    offset,
    limit,
    reset,
    updateRange,
  }
}
