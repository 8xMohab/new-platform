/**
 * Splits a production quantity into segment quantities. Every segment holds at
 * most `maxSegmentSize` physical units, so only the last one can be smaller.
 *
 * splitQuantityIntoSegments(120_000, 50_000) // [50_000, 50_000, 20_000]
 */
export function splitQuantityIntoSegments(
  quantity: number,
  maxSegmentSize: number,
): number[] {
  const fullSegments = Math.floor(quantity / maxSegmentSize)
  const remainder = quantity % maxSegmentSize

  const quantities = Array.from({ length: fullSegments }, () => maxSegmentSize)

  if (remainder > 0) {
    quantities.push(remainder)
  }

  return quantities
}
