import { z } from 'zod'

const serverEnvSchema = z.object({
  DATABASE_URL: z
    .url()
    .refine(
      (value) => ['postgres:', 'postgresql:'].includes(new URL(value).protocol),
      'DATABASE_URL must use the postgres or postgresql protocol',
    ),
  NUXT_APP_SECRET: z
    .string()
    .min(32, 'NUXT_APP_SECRET must be at least 32 characters')
    .optional(),
})

export type ServerEnv = z.infer<typeof serverEnvSchema>

let cachedEnv: Readonly<ServerEnv> | undefined

export function getServerEnv(): Readonly<ServerEnv> {
  if (cachedEnv) {
    return cachedEnv
  }

  const result = serverEnvSchema.safeParse(process.env)

  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('\n')

    throw new Error(`Invalid server environment variables:\n${issues}`)
  }

  cachedEnv = Object.freeze(result.data)

  return cachedEnv
}
