import { verificationConfig } from '../config/verification'

/** Number of reserve security codes generated for a segment. */
export function getReserveQuantity(
  quantity: number,
  redundancyEnabled: boolean,
  redundancyPercentage: number,
): number {
  if (!Number.isSafeInteger(quantity) || quantity <= 0) {
    throw new RangeError('Segment quantity must be a positive safe integer.')
  }

  if (!redundancyEnabled) {
    return 0
  }

  if (
    !Number.isSafeInteger(redundancyPercentage) ||
    redundancyPercentage < 1 ||
    redundancyPercentage > verificationConfig.maxRedundancyPercentage
  ) {
    throw new RangeError(
      'Redundancy percentage must be a positive integer within the configured bound.',
    )
  }

  return Math.ceil((quantity * redundancyPercentage) / 100)
}

/** Total generated security-code slots: physical units plus reserve codes. */
export function getCodeQuantity(
  quantity: number,
  redundancyEnabled: boolean,
  redundancyPercentage: number,
): number {
  return (
    quantity +
    getReserveQuantity(quantity, redundancyEnabled, redundancyPercentage)
  )
}
