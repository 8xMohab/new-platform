interface PostgresError {
  code?: string
  constraint_name?: string
}

/** Lets services turn a database uniqueness violation into a stable API error. */
export function isUniqueViolation(error: unknown, constraint: string): boolean {
  const candidate = error as PostgresError | null

  return candidate?.code === '23505' && candidate.constraint_name === constraint
}
