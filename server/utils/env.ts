import { z } from 'zod'
import {
  defaultDkimSelector,
  defaultOtpEmailRecipient,
} from '../../shared/config/email'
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

const emptyStringToUndefined = (value: unknown) =>
  typeof value === 'string' && value.trim() === '' ? undefined : value

const optionalTrimmedString = z.preprocess(
  emptyStringToUndefined,
  z.string().trim().min(1).optional(),
)

const optionalNonEmptyString = z.preprocess(
  emptyStringToUndefined,
  z.string().min(1).optional(),
)

const optionalEmailSchema = z.preprocess(
  emptyStringToUndefined,
  z.email().optional(),
)

const otpEmailRecipientSchema = z.preprocess(
  emptyStringToUndefined,
  z.email().default(defaultOtpEmailRecipient),
)

const smtpPortSchema = z.preprocess(
  emptyStringToUndefined,
  z.coerce
    .number()
    .int('SMTP_PORT must be an integer')
    .min(1, 'SMTP_PORT must be between 1 and 65535')
    .max(65535, 'SMTP_PORT must be between 1 and 65535')
    .default(587),
)

const smtpSecureSchema = z.preprocess(
  emptyStringToUndefined,
  z.stringbool().optional(),
)

const domainPattern =
  /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/

const optionalDomainSchema = z.preprocess(
  emptyStringToUndefined,
  z
    .string()
    .trim()
    .toLowerCase()
    .regex(domainPattern, 'MAIL_DOMAIN must be a valid domain name')
    .optional(),
)

const optionalHostSchema = z.preprocess(
  emptyStringToUndefined,
  z
    .string()
    .trim()
    .toLowerCase()
    .regex(domainPattern, 'MAIL_HOST must be a valid mail host name')
    .optional(),
)

const dkimSelectorSchema = z.preprocess(
  emptyStringToUndefined,
  z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/,
      'DKIM_SELECTOR must contain only letters, digits, and hyphens',
    )
    .default(defaultDkimSelector),
)

const dmarcPolicySchema = z.preprocess(
  emptyStringToUndefined,
  z.enum(['none', 'quarantine', 'reject']).optional(),
)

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
  // Used by the root-user setup script; the running app does not need it.
  ROOT_USER_EMAIL: z
    .email('ROOT_USER_EMAIL must be a valid email address')
    .optional(),
  // Outgoing OTP email. Development logs codes instead of sending them;
  // non-development builds require SMTP settings when an OTP is requested.
  SMTP_HOST: optionalTrimmedString,
  SMTP_PORT: smtpPortSchema,
  SMTP_SECURE: smtpSecureSchema,
  SMTP_USER: optionalTrimmedString,
  SMTP_PASSWORD: optionalNonEmptyString,
  SMTP_FROM: optionalTrimmedString,
  // Temporary delivery sink: every OTP, including phone-login and claim OTPs,
  // is sent to this address until real production delivery is enabled.
  OTP_EMAIL_RECIPIENT: otpEmailRecipientSchema,
  // DNS records generated by `pnpm mail:dns`.
  MAIL_DOMAIN: optionalDomainSchema,
  MAIL_HOST: optionalHostSchema,
  DKIM_SELECTOR: dkimSelectorSchema,
  DKIM_PRIVATE_KEY_PATH: optionalTrimmedString,
  DMARC_RUA: optionalEmailSchema,
  DMARC_POLICY: dmarcPolicySchema,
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
