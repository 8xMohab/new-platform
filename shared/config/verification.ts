/**
 * System-wide verification constants, defined in
 * `Architecture/Processes/Product Verification.md`. Keep verification numbers
 * here instead of scattering them through the application.
 *
 * Security-code generation is implemented in a later step. Segments already
 * record the key and algorithm version they were created with, and old
 * versions must remain available for verifying previously printed products.
 */
export const verificationConfig = {
  /** Maximum physical units per segment (not counting reserve codes). */
  maxSegmentSize: 50_000,
  redundancyPercentage: 10,
  securityCodeLength: 4,
  securityCodeAlphabet: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  securityCodeRadix: 36,
  /** Versions stamped on newly created segments. */
  currentKeyVersion: 1,
  currentAlgorithmVersion: 1,
} as const
