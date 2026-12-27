/** Reads string values from the current route query for resource filters. */
export function useAdminResourceQuery() {
  const route = useRoute()

  function value(key: string, fallback = ''): string {
    const raw = route.query[key]
    const candidate = Array.isArray(raw) ? raw[0] : raw

    return typeof candidate === 'string' && candidate.length > 0
      ? candidate
      : fallback
  }

  return {
    route,
    value,
  }
}
