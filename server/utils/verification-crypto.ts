import { hkdfSync } from 'node:crypto'
import { FF1 } from '@noble/ciphers/ff1.js'
import { verificationConfig } from '#shared/config/verification'
import { getServerEnv } from './env'

export interface SegmentCryptoContext {
  segmentId: string
  quantity: number
  codeQuantity: number
  keyVersion: number
  algorithmVersion: number
}

interface AlgorithmConfiguration {
  codeLength: number
  radix: number
  alphabet: string
}

const HKDF_SALT = Buffer.from(
  'new-platform:product-verification:hkdf-salt:v1',
  'utf8',
)

const DERIVED_KEY_BYTES = 32

function getAlgorithmConfiguration(
  algorithmVersion: number,
): AlgorithmConfiguration {
  // Old algorithm versions must remain supported after newer ones are added.
  switch (algorithmVersion) {
    case 1: {
      const configuration = {
        codeLength: verificationConfig.securityCodeLength,
        radix: verificationConfig.securityCodeRadix,
        alphabet: verificationConfig.securityCodeAlphabet,
      }

      if (configuration.alphabet.length !== configuration.radix) {
        throw new Error(
          'The security-code alphabet length must match its radix.',
        )
      }

      return configuration
    }
    default:
      throw new Error(
        `Unsupported verification algorithm version: ${algorithmVersion}`,
      )
  }
}

function getMasterSecret(keyVersion: number): Uint8Array {
  const encoded = getServerEnv().VERIFICATION_MASTER_SECRETS[String(keyVersion)]

  if (!encoded) {
    throw new Error(
      `Missing verification master secret for key version ${keyVersion}.`,
    )
  }

  return new Uint8Array(Buffer.from(encoded, 'base64'))
}

function deriveSegmentKey(context: SegmentCryptoContext): Uint8Array {
  const masterSecret = getMasterSecret(context.keyVersion)

  // Include all version and segment inputs so the derived key is bound to both
  // the algorithm/key generation and the segment's public identity.
  const info = Buffer.from(
    [
      'new-platform:product-verification',
      `key-version:${context.keyVersion}`,
      `algorithm-version:${context.algorithmVersion}`,
      `segment:${context.segmentId}`,
    ].join(':'),
    'utf8',
  )

  const derived = hkdfSync(
    'sha256',
    masterSecret,
    HKDF_SALT,
    info,
    DERIVED_KEY_BYTES,
  )

  return new Uint8Array(derived)
}

function encodeSlotToDigits(
  slot: number,
  length: number,
  radix: number,
): number[] {
  if (!Number.isSafeInteger(slot) || slot < 0) {
    throw new RangeError('Code slot must be a non-negative integer.')
  }

  const digits = new Array<number>(length).fill(0)
  let remaining = slot

  for (let index = length - 1; index >= 0; index--) {
    digits[index] = remaining % radix
    remaining = Math.floor(remaining / radix)
  }

  if (remaining > 0) {
    throw new RangeError('Code slot exceeds the configured code domain.')
  }

  return digits
}

function decodeDigitsToSlot(digits: number[], radix: number): number {
  let value = 0

  for (const digit of digits) {
    if (!Number.isInteger(digit) || digit < 0 || digit >= radix) {
      throw new RangeError('Encrypted digit is outside the radix.')
    }

    value = value * radix + digit
  }

  return value
}

export function isWellFormedSecurityCode(
  code: string,
  algorithmVersion: number = verificationConfig.currentAlgorithmVersion,
): boolean {
  const configuration = getAlgorithmConfiguration(algorithmVersion)
  const characters = Array.from(code)

  return (
    characters.length === configuration.codeLength &&
    characters.every((character) => configuration.alphabet.includes(character))
  )
}

export interface SecurityCodeGenerator {
  /** Total code slots, including reserve codes. */
  codeQuantity: number
  /** Deterministically generates the code for an allocated slot. */
  generate(codeSlot: number): string
}

/**
 * Builds a reusable generator for one segment. Deriving the key and algorithm
 * configuration once keeps bulk printer exports from repeating that work for
 * every physical unit.
 */
export function createSecurityCodeGenerator(
  context: SegmentCryptoContext,
): SecurityCodeGenerator {
  const { codeQuantity } = context

  if (!Number.isSafeInteger(codeQuantity) || codeQuantity < context.quantity) {
    throw new RangeError(
      'Segment code quantity must be an integer at least equal to its unit quantity.',
    )
  }

  const algorithm = getAlgorithmConfiguration(context.algorithmVersion)
  const cipher = FF1(algorithm.radix, deriveSegmentKey(context))

  return {
    codeQuantity,
    generate(codeSlot: number) {
      if (
        !Number.isSafeInteger(codeSlot) ||
        codeSlot < 1 ||
        codeSlot > codeQuantity
      ) {
        throw new RangeError(`Code slot must be between 1 and ${codeQuantity}.`)
      }

      const digits = encodeSlotToDigits(
        codeSlot,
        algorithm.codeLength,
        algorithm.radix,
      )
      const encrypted = cipher.encrypt(digits)

      return encrypted.map((digit) => algorithm.alphabet[digit]).join('')
    },
  }
}

/**
 * Deterministically generates the security code for a code slot. Slots
 * `1..quantity` are original unit codes; slots above `quantity` up to
 * `codeQuantity` are reserve codes.
 */
export function generateSecurityCode(
  context: SegmentCryptoContext,
  codeSlot: number,
): string {
  return createSecurityCodeGenerator(context).generate(codeSlot)
}

/**
 * Decrypts a well-formed security code to its code slot. The caller must
 * verify that the returned slot is within `1..codeQuantity`.
 */
export function decryptSecurityCodeSlot(
  context: SegmentCryptoContext,
  securityCode: string,
): number {
  const algorithm = getAlgorithmConfiguration(context.algorithmVersion)

  if (!isWellFormedSecurityCode(securityCode, context.algorithmVersion)) {
    throw new RangeError('Security code does not match the expected format.')
  }

  const digits = Array.from(securityCode).map((character) =>
    algorithm.alphabet.indexOf(character),
  )
  const cipher = FF1(algorithm.radix, deriveSegmentKey(context))
  const decrypted = cipher.decrypt(digits)

  return decodeDigitsToSlot(decrypted, algorithm.radix)
}
