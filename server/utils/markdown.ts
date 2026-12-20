import MarkdownIt from 'markdown-it'

const headingPattern = /^(#{1,6})(\s+.*)$/
const fencePattern = /^\s*(`{3,}|~{3,})/

/**
 * Markdown is stored as authored in the database. Raw HTML is disabled so
 * editors can only produce the structured Markdown the renderer understands.
 */
const markdown = new MarkdownIt({
  html: false,
  linkify: true,
})

/**
 * Editorial content is always embedded in a page that already owns the h1
 * (the product or review title). Normalize the document's ATX heading levels
 * so its top-most heading renders as h2 and deeper headings keep their
 * relative hierarchy. Headings inside fenced code blocks are untouched.
 */
export function normalizeMarkdownHeadings(markdownSource: string): string {
  const lines = markdownSource.split('\n')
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
    return markdownSource
  }

  const minDepth = Math.min(...headings.map((heading) => heading.depth))
  const shift = 2 - minDepth

  if (shift === 0) {
    return markdownSource
  }

  for (const heading of headings) {
    const depth = Math.min(6, Math.max(2, heading.depth + shift))
    lines[heading.index] =
      '#'.repeat(depth) + lines[heading.index]!.slice(heading.depth)
  }

  return lines.join('\n')
}

/**
 * Renders stored Markdown to HTML for server-rendered pages. Returns null for
 * empty or whitespace-only content so pages can hide the content section.
 */
export function renderMarkdownContent(
  source: string | null | undefined,
): string | null {
  const trimmed = source?.trim()

  if (!trimmed) {
    return null
  }

  return markdown.render(normalizeMarkdownHeadings(trimmed))
}
