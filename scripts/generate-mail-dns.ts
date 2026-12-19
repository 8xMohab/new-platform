import { generateKeyPairSync } from 'node:crypto'
import { chmod, mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { dkimKeyBits } from '../shared/config/email'
import { getServerEnv } from '../server/utils/env'

/**
 * Generates a fresh DKIM RSA key pair and prints the SPF, DKIM, and DMARC TXT
 * records for MAIL_DOMAIN. Every run replaces the private key file, so update
 * the published DKIM record after each run.
 *
 *   pnpm mail:dns
 */
const env = getServerEnv()

if (!env.MAIL_DOMAIN) {
  console.error('MAIL_DOMAIN is required, for example: MAIL_DOMAIN=example.com')
  process.exit(1)
}

const domain = env.MAIL_DOMAIN
const selector = env.DKIM_SELECTOR
const configuredKeyPath =
  env.DKIM_PRIVATE_KEY_PATH ?? `secrets/dkim/${selector}.private.pem`
const keyPath = resolve(process.cwd(), configuredKeyPath)

const { publicKey, privateKey } = generateKeyPairSync('rsa', {
  modulusLength: dkimKeyBits,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
})

const publicKeyBase64 = publicKey
  .replace(/-----BEGIN PUBLIC KEY-----/g, '')
  .replace(/-----END PUBLIC KEY-----/g, '')
  .replace(/\s+/g, '')

const spfParts = ['v=spf1', 'mx']
if (env.MAIL_HOST) {
  spfParts.push(`a:${env.MAIL_HOST}`)
}
spfParts.push('-all')
const spfRecord = spfParts.join(' ')

const dkimRecord = `v=DKIM1; k=rsa; p=${publicKeyBase64}`

const dmarcParts = [
  'v=DMARC1',
  `p=${env.DMARC_POLICY ?? 'none'}`,
  ...(env.DMARC_RUA ? [`rua=mailto:${env.DMARC_RUA}`] : []),
  'adkim=r',
  'aspf=r',
  'pct=100',
]
const dmarcRecord = dmarcParts.join('; ')

await mkdir(dirname(keyPath), { recursive: true })
await writeFile(keyPath, privateKey, { encoding: 'utf8', mode: 0o600 })
await chmod(keyPath, 0o600)

console.info(`Generated a new ${dkimKeyBits}-bit DKIM key for ${domain}.`)
console.info(`Private key written to ${keyPath} (permissions 600).`)
console.info('')
console.info('DNS TXT records:')
console.info(`SPF    ${domain}    "${spfRecord}"`)
console.info(`DKIM   ${selector}._domainkey.${domain}    "${dkimRecord}"`)
console.info(`DMARC  _dmarc.${domain}    "${dmarcRecord}"`)
console.info('')
console.info(
  'Update the DKIM TXT record in DNS after every run; the previous key is no longer in use.',
)
console.info(
  env.DKIM_PRIVATE_KEY_PATH
    ? `DKIM signing uses DKIM_PRIVATE_KEY_PATH=${configuredKeyPath}.`
    : `To let the app sign outgoing mail, set DKIM_PRIVATE_KEY_PATH=${configuredKeyPath} in the environment.`,
)
