/**
 * Collapses whitespace and shortens plain text at a word boundary. The text is
 * returned unchanged when it already fits, so short descriptions are not
 * decorated with an ellipsis.
 */
export function createExcerpt(value: string, maxLength: number): string {
  const text = value.replace(/\s+/g, ' ').trim()

  if (text.length <= maxLength) {
    return text
  }

  const head = text.slice(0, maxLength)
  const lastWordBoundary = head.lastIndexOf(' ')

  const excerpt = (
    lastWordBoundary > 0 ? head.slice(0, lastWordBoundary) : head
  ).trimEnd()

  return `${excerpt}…`
}
