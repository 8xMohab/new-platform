interface PostgresError {
  code?: string
  constraint_name?: string
  cause?: unknown
}

/**
 * Lets services turn a database uniqueness violation into a stable API error.
 * Drizzle wraps driver errors, so the PostgreSQL details can live in `cause`.
 */
export function isUniqueViolation(error: unknown, constraint: string): boolean {
  let candidate: PostgresError | null = (error as PostgresError) ?? null

  for (let depth = 0; candidate && depth < 5; depth += 1) {
    if (
      candidate.code === '23505' &&
      candidate.constraint_name === constraint
    ) {
      return true
    }

    candidate = (candidate.cause as PostgresError | undefined) ?? null
  }

  return false
}

/** Detects PostgreSQL foreign-key violations, including Drizzle-wrapped ones. */
export function isForeignKeyViolation(error: unknown): boolean {
  let candidate: PostgresError | null = (error as PostgresError) ?? null

  for (let depth = 0; candidate && depth < 5; depth += 1) {
    if (candidate.code === '23503') {
      return true
    }

    candidate = (candidate.cause as PostgresError | undefined) ?? null
  }

  return false
}
