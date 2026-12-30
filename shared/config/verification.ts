/**
 * System-wide verification constants documented in `FEATURE_MAP.md`. Keep
 * verification numbers here instead of scattering them through the
 * application. Segments record the key and algorithm version they were
 * created with, and old versions must remain available for verifying
 * previously printed products.
 */
export const verificationConfig = {
  /** Maximum physical units per segment (not counting reserve codes). */
  maxSegmentSize: 50_000,
  /** Defaults and bounds for per-item redundancy configuration. */
  defaultRedundancyPercentage: 10,
  maxRedundancyPercentage: 100,
  securityCodeLength: 6,
  securityCodeAlphabet: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  securityCodeRadix: 36,
  /** Versions stamped on newly created segments. */
  currentKeyVersion: 1,
  currentAlgorithmVersion: 1,
  /** Lifetime of the proof token issued after a successful unclaimed verification. */
  verificationProofTtlSeconds: 15 * 60,
} as const
