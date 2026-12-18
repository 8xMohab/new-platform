const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** True when the value is a canonical UUID (used for stable entity IDs). */
export function isUuid(value: string): boolean {
  return uuidPattern.test(value)
}
