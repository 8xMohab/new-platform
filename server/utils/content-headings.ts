const headingPattern = /^(#{1,6})(\s+.*)$/
const fencePattern = /^\s*(`{3,}|~{3,})/

/**
 * Editorial content is always embedded in a page that already owns the h1
 * (the product or review title). Normalize the document's ATX heading levels
 * so its top-most heading renders as h2 and deeper headings keep their
 * relative hierarchy. Headings inside fenced code blocks are untouched.
 */
export function normalizeMarkdownHeadings(markdown: string): string {
  const lines = markdown.split('\n')
  const headings: { index: number; depth: number }[] = []
  let openFence: string | null = null

  for (const [index, line] of lines.entries()) {
    const fence = fencePattern.exec(line)?.[1]

    if (fence) {
      const marker = fence.charAt(0)

      if (openFence === null) {
        openFence = marker
      } else if (openFence === marker) {
        openFence = null
      }

      continue
    }

    if (openFence !== null) {
      continue
    }

    const heading = headingPattern.exec(line)

    if (heading?.[1]) {
      headings.push({ index, depth: heading[1].length })
    }
  }

  if (headings.length === 0) {
    return markdown
  }

  const minDepth = Math.min(...headings.map((heading) => heading.depth))
  const shift = 2 - minDepth

  if (shift === 0) {
    return markdown
  }

  for (const heading of headings) {
    const depth = Math.min(6, Math.max(2, heading.depth + shift))
    lines[heading.index] =
      '#'.repeat(depth) + lines[heading.index]!.slice(heading.depth)
  }

  return lines.join('\n')
}
