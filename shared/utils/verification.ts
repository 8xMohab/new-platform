import { verificationConfig } from '../config/verification'

/** Number of reserve security codes generated for a segment. */
export function getReserveQuantity(quantity: number): number {
  if (!Number.isSafeInteger(quantity) || quantity <= 0) {
    throw new RangeError('Segment quantity must be a positive safe integer.')
  }

  return Math.ceil((quantity * verificationConfig.redundancyPercentage) / 100)
}

/** Total generated security-code slots: physical units plus reserve codes. */
export function getCodeQuantity(quantity: number): number {
  return quantity + getReserveQuantity(quantity)
}
