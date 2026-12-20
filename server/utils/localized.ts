import { type Column, sql } from 'drizzle-orm'

/** Selects a translated column with active-locale → fallback-locale resolution. */
export function localized(active: Column, fallback: Column, name: string) {
  return sql<string>`coalesce(${active}, ${fallback})`.as(name)
}
