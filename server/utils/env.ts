import { z } from 'zod'
import { verificationConfig } from '../../shared/config/verification'

function parseVerificationMasterSecrets(
  value: string,
): { ok: true; value: Record<string, string> } | { ok: false; error: string } {
  let parsed: unknown

  try {
    parsed = JSON.parse(value)
  } catch {
    return {
      ok: false,
      error: 'VERIFICATION_MASTER_SECRETS must be a JSON object',
    }
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      ok: false,
      error: 'VERIFICATION_MASTER_SECRETS must be a JSON object',
    }
  }

  const entries = Object.entries(parsed as Record<string, unknown>)

  if (entries.length === 0) {
    return {
      ok: false,
      error: 'VERIFICATION_MASTER_SECRETS must define at least one key version',
    }
  }

  const secrets: Record<string, string> = {}

  for (const [version, secret] of entries) {
    if (!/^[1-9]\d*$/.test(version) || !Number.isSafeInteger(Number(version))) {
      return {
        ok: false,
        error: `VERIFICATION_MASTER_SECRETS key "${version}" must be a positive integer version`,
      }
    }

    if (typeof secret !== 'string') {
      return {
        ok: false,
        error: `VERIFICATION_MASTER_SECRETS version ${version} must be a base64 string`,
      }
    }

    const decoded = Buffer.from(secret, 'base64')

    if (decoded.length < 32 || decoded.toString('base64') !== secret) {
      return {
        ok: false,
        error: `VERIFICATION_MASTER_SECRETS version ${version} must be canonical base64 encoding at least 32 bytes`,
      }
    }

    secrets[version] = secret
  }

  if (!secrets[String(verificationConfig.currentKeyVersion)]) {
    return {
      ok: false,
      error: `VERIFICATION_MASTER_SECRETS must include the current key version ${verificationConfig.currentKeyVersion}`,
    }
  }

  return { ok: true, value: Object.freeze(secrets) }
}

const verificationMasterSecretsSchema = z
  .string()
  .min(1, 'VERIFICATION_MASTER_SECRETS is required')
  .max(10_000, 'VERIFICATION_MASTER_SECRETS is too large')
  .transform((value, ctx) => {
    const result = parseVerificationMasterSecrets(value)

    if (!result.ok) {
      ctx.addIssue({ code: 'custom', message: result.error })
      return z.NEVER
    }

    return result.value
  })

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
  VERIFICATION_MASTER_SECRETS: verificationMasterSecretsSchema,
  // Canonical public origin (optionally with a base path) used in printed QR
  // codes. Falls back to the incoming request origin when unset.
  PUBLIC_SITE_URL: z
    .url({
      protocol: /^https?$/,
      error: 'PUBLIC_SITE_URL must be an http(s) URL',
    })
    .transform((value) => value.replace(/\/+$/, ''))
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
