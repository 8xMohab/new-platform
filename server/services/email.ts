import { readFile } from 'node:fs/promises'
import nodemailer from 'nodemailer'
import type { SupportedLocale } from '#shared/config/locales'
import { supportedLocales } from '#shared/config/locales'
import enMessages from '../../localization/en.json'
import arMessages from '../../localization/ar.json'
import { getServerEnv } from '../utils/env'

const otpEmailMessages = {
  en: enMessages.auth.otpEmail,
  ar: arMessages.auth.otpEmail,
} satisfies Record<
  SupportedLocale,
  { subject: string; intro: string; expiry: string; ignore: string }
>

interface RenderedOtpEmail {
  subject: string
  text: string
  html: string
}

interface OtpEmailDelivery {
  code: string
  expiresInSeconds: number
  locale: SupportedLocale
}

function escapeHtml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[character]!,
  )
}

function renderOtpEmail(
  locale: SupportedLocale,
  code: string,
  minutes: number,
): RenderedOtpEmail {
  const messages = otpEmailMessages[locale] ?? otpEmailMessages.en
  const localeConfig = supportedLocales.find(
    (candidate) => candidate.code === locale,
  )
  const dir = localeConfig?.dir ?? 'ltr'
  const lang = localeConfig?.language ?? locale
  const expiry = messages.expiry.replace('{minutes}', String(minutes))
  const text = [messages.intro, '', code, '', expiry, '', messages.ignore].join(
    '\n',
  )
  const html = `<!doctype html>
<html lang="${escapeHtml(lang)}" dir="${dir}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(messages.subject)}</title>
  </head>
  <body style="margin: 0; padding: 24px; background: #f3f4f6; font-family: Arial, Helvetica, sans-serif; color: #111827;">
    <div style="max-width: 480px; margin: 0 auto; padding: 32px; background: #ffffff; border-radius: 12px;">
      <h1 style="margin: 0 0 20px; font-size: 20px; line-height: 1.4;">${escapeHtml(messages.subject)}</h1>
      <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.6;">${escapeHtml(messages.intro)}</p>
      <p style="margin: 0 0 16px; font-size: 32px; line-height: 1.2; font-weight: 700; letter-spacing: 6px; font-family: 'Courier New', Courier, monospace;">${escapeHtml(code)}</p>
      <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.6;">${escapeHtml(expiry)}</p>
      <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #6b7280;">${escapeHtml(messages.ignore)}</p>
    </div>
  </body>
</html>`

  return { subject: messages.subject, text, html }
}

function getSmtpConfig() {
  const env = getServerEnv()

  if (!env.SMTP_HOST) {
    throw new Error('SMTP_HOST is required to send OTP emails.')
  }

  if (!env.SMTP_FROM) {
    throw new Error('SMTP_FROM is required to send OTP emails.')
  }

  if (Boolean(env.SMTP_USER) !== Boolean(env.SMTP_PASSWORD)) {
    throw new Error('SMTP_USER and SMTP_PASSWORD must be configured together.')
  }

  return {
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE ?? env.SMTP_PORT === 465,
    auth:
      env.SMTP_USER && env.SMTP_PASSWORD
        ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD }
        : undefined,
    from: env.SMTP_FROM,
    recipient: env.OTP_EMAIL_RECIPIENT,
  }
}

async function getDkimConfig() {
  const env = getServerEnv()

  if (!env.DKIM_PRIVATE_KEY_PATH) {
    return undefined
  }

  if (!env.MAIL_DOMAIN) {
    throw new Error('MAIL_DOMAIN is required when DKIM signing is enabled.')
  }

  let privateKey: string

  try {
    privateKey = await readFile(env.DKIM_PRIVATE_KEY_PATH, 'utf8')
  } catch (error) {
    throw new Error(
      `Could not read DKIM private key at ${env.DKIM_PRIVATE_KEY_PATH}. Run \`pnpm mail:dns\` to generate one.`,
      { cause: error },
    )
  }

  return {
    domainName: env.MAIL_DOMAIN,
    keySelector: env.DKIM_SELECTOR,
    privateKey,
  }
}

/**
 * Sends an OTP by email. Until real recipient delivery is wired up, every OTP
 * (email logins, phone logins, and claims) goes to OTP_EMAIL_RECIPIENT.
 */
export async function sendOtpEmail({
  code,
  expiresInSeconds,
  locale,
}: OtpEmailDelivery): Promise<void> {
  const smtp = getSmtpConfig()
  const dkim = await getDkimConfig()
  const minutes = Math.max(1, Math.round(expiresInSeconds / 60))
  const rendered = renderOtpEmail(locale, code, minutes)
  const transporter = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: smtp.auth,
  })

  try {
    await transporter.sendMail({
      from: smtp.from,
      to: smtp.recipient,
      subject: rendered.subject,
      text: rendered.text,
      html: rendered.html,
      ...(dkim ? { dkim } : {}),
    })
  } finally {
    transporter.close()
  }
}
