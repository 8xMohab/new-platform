#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * Bilingual content-map export/import for localization/en.json and ar.json.
 *
 *   node scripts/content-map.mjs export  # JSON -> markdown map (overwrites edits)
 *   node scripts/content-map.mjs import  # markdown map -> JSON
 *   node scripts/content-map.mjs check   # validate map without writing JSON
 */

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const EN_PATH = path.join(ROOT, 'localization/en.json')
const AR_PATH = path.join(ROOT, 'localization/ar.json')
const MAP_PATH = path.join(ROOT, 'localization/CONTENT_MAP.md')

const ENTRY_RE = /^#### `([^`]+)`$/
const FENCE_OPEN_RE = /^(`{3,})text$/
const PLACEHOLDER_RE = /\{[^{}\s]+\}/g

const PARTS = [
  {
    title: 'Global shell and shared UI',
    description:
      'Application identity, navigation, shared actions, feedback, appearance, and reusable UI copy.',
    keys: [
      'app',
      'navigation',
      'footer',
      'languageSwitcher',
      'locales',
      'appearance',
      'common',
      'errors',
      'placeholders',
      'editor',
      'adminResources',
    ],
  },
  {
    title: 'Public storefront and content',
    description:
      'Public-facing pages and the shared public/admin copy for products, reviews, categories, and product verification.',
    keys: ['home', 'about', 'products', 'reviews', 'categories', 'verify'],
  },
  {
    title: 'Authentication and customer account',
    description:
      'Login, OTP verification, account pages, and profile management.',
    keys: ['auth', 'account', 'profile'],
  },
  {
    title: 'Production, verification and enforcement',
    description:
      'Batches, items, segments, security codes, claims, invalidations, and verification history.',
    keys: [
      'batches',
      'items',
      'segments',
      'claims',
      'invalidations',
      'verifications',
    ],
  },
  {
    title: 'Loyalty shop',
    description:
      'Public shop and customer inventory copy, plus loyalty shop administration for items, orders, inventory, transactions, and stock.',
    keys: ['shop', 'adminShop'],
  },
  {
    title: 'Administration, access and site operations',
    description:
      'Admin overview, access control, users, notifications, announcements, media, site control, and bulk operations.',
    keys: [
      'admin',
      'permissions',
      'roles',
      'users',
      'notifications',
      'announcements',
      'media',
      'siteControl',
      'bulk',
    ],
  },
  {
    title: 'In-app documentation',
    description:
      'The complete bilingual staff and developer handbook rendered inside the admin application.',
    keys: ['docs'],
  },
]

const SECTION_LABELS = {
  app: 'Application name and description',
  navigation: 'Navigation, sidebar, menu groups, and breadcrumb labels',
  footer: 'Public footer and copyright copy',
  languageSwitcher: 'Language switcher labels',
  locales: 'Locale display names',
  appearance: 'Appearance menu, color mode, and theme presets',
  common: 'Shared actions such as retry, cancel, loading, and close',
  errors: 'Shared error messages',
  placeholders: 'Reusable empty states and placeholders',
  editor: 'Markdown editor toolbar commands',
  adminResources: 'Shared admin list, export, pagination, and filter controls',
  home: 'Public home page',
  about: 'Public about page',
  products: 'Public and admin product content, forms, filters, and errors',
  reviews: 'Public and admin review content, lifecycle, forms, and errors',
  categories: 'Public and admin category content, forms, and lifecycle',
  verify: 'Public product verification and claim flow',
  auth: 'Login, OTP verification, registration states, and auth errors',
  account: 'Customer account overview',
  profile: 'Profile details, actions, dialogs, and feedback',
  batches: 'Batch management, forms, cards, and errors',
  items: 'Batch item management',
  segments: 'Segments, security codes, replacements, confirmations, and export',
  claims: 'Claim management, details, revocation, and bulk actions',
  invalidations: 'Invalidation management, reasons, details, and bulk actions',
  verifications: 'Verification history, table, filters, and export',
  shop: 'Public loyalty shop, item details, account inventory, and redemption',
  adminShop:
    'Loyalty shop administration for overview, items, orders, inventory, transactions, and stock',
  admin: 'Admin dashboard, quick access, and navigation groups',
  permissions: 'Permission resource and action labels',
  roles: 'Role management, permissions editor, and errors',
  users: 'User management, forms, filters, and errors',
  notifications: 'In-app notification center, types, and actions',
  announcements: 'Announcement management, audiences, fields, and feedback',
  media: 'Media library, upload form, picker, and feedback',
  siteControl: 'Site states, service ribbon, status fields, and admin form',
  bulk: 'Central bulk CSV operation templates, results, and errors',
  docs: 'In-app admin and developer documentation content',
}

function parseArgs(argv) {
  const command = argv[0]

  if (!command || !['export', 'import', 'check'].includes(command)) {
    console.error('Usage: node scripts/content-map.mjs <export|import|check>')
    process.exit(1)
  }

  return command
}

function readLocale(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'))
}

function isStructuralPath(keyPath) {
  return /^docs\.(?:home|pages\.[^.]+)\.sections\.\d+\.(?:id|blocks\.\d+\.(?:type|tone))$/.test(
    keyPath,
  )
}

function walkStrings(value, parts = [], out = []) {
  if (typeof value === 'string') {
    if (parts.some((part) => String(part).includes('.'))) {
      throw new Error(
        `Translation key segments cannot contain dots: ${parts.join('.')}`,
      )
    }

    out.push({ path: parts.join('.'), parts, value })
    return out
  }

  if (Array.isArray(value)) {
    value.forEach((item, index) =>
      walkStrings(item, [...parts, String(index)], out),
    )
    return out
  }

  if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      walkStrings(child, [...parts, key], out)
    }
  }

  return out
}

function setAtParts(root, parts, value) {
  let current = root

  for (let index = 0; index < parts.length - 1; index += 1) {
    current = current[parts[index]]
  }

  current[parts.at(-1)] = value
}

function orderedKeysFor(root) {
  const order = []

  for (const part of PARTS) {
    for (const key of part.keys) {
      if (!(key in root)) {
        throw new Error(`Content-map section "${key}" is missing from locale`)
      }

      order.push(key)
    }
  }

  const known = new Set(order)
  const missing = Object.keys(root).filter((key) => !known.has(key))

  if (missing.length > 0) {
    throw new Error(
      `Unsectioned top-level locale keys: ${missing.join(', ')}. Add them to PARTS in scripts/content-map.mjs.`,
    )
  }

  return order
}

function placeholderList(value) {
  return [...new Set(value.match(PLACEHOLDER_RE) ?? [])].sort()
}

function sameList(left, right) {
  return (
    left.length === right.length &&
    left.every((value, index) => value === right[index])
  )
}

function fenceFor(value) {
  const longestBacktickRun = Math.max(
    0,
    ...(value.match(/`+/g) ?? []).map((run) => run.length),
  )

  return '`'.repeat(Math.max(3, longestBacktickRun + 1))
}

function renderTextBlock(value) {
  const fence = fenceFor(value)

  return `${fence}text\n${value}\n${fence}`
}

function renderEntry(keyPath, enValue, arValue) {
  return [
    `#### \`${keyPath}\``,
    '',
    '**English (en)**',
    '',
    renderTextBlock(enValue),
    '',
    '**Arabic (ar)**',
    '',
    renderTextBlock(arValue),
    '',
  ].join('\n')
}

function headingSlug(value) {
  return value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
}

function buildMarkdown(en, ar) {
  const enLeaves = walkStrings(en).filter(
    (leaf) => !isStructuralPath(leaf.path),
  )
  const arLeaves = walkStrings(ar).filter(
    (leaf) => !isStructuralPath(leaf.path),
  )

  if (enLeaves.length !== arLeaves.length) {
    throw new Error(
      `Locale copy leaf counts differ: en=${enLeaves.length}, ar=${arLeaves.length}`,
    )
  }

  const arByPath = new Map(arLeaves.map((leaf) => [leaf.path, leaf.value]))
  const topOrder = orderedKeysFor(en)
  const arOrder = orderedKeysFor(ar)

  if (topOrder.join('\n') !== arOrder.join('\n')) {
    throw new Error('English and Arabic top-level key order differs')
  }

  const lines = [
    '# Content Map',
    '',
    'Bilingual working copy for all marketing, UI, and documentation copy in the platform.',
    '',
    `This map contains **${enLeaves.length.toLocaleString('en-US')} copy entries** per locale (English and Arabic), grouped into ${PARTS.length} parts and ${topOrder.length} sections. English and Arabic are shown one after the other for each key.`,
    '',
    'Non-copy documentation structure values (`id`, `type`, and `tone`) are intentionally left out of this map and stay unchanged in the JSON files.',
    '',
    '## How to edit and import',
    '',
    '- Edit only the text inside the `text` blocks. Keep the English and Arabic blocks in their existing order.',
    '- Do not rename, remove, reorder, or duplicate headings, key paths, locale labels, or fence lines.',
    '- Keep placeholders such as `{count}`, `{name}`, and `{locale}` intact; the importer rejects missing or added placeholders.',
    '- Validate edits without writing JSON: `pnpm content:check`',
    '- Write the map back to `localization/en.json` and `localization/ar.json`: `pnpm content:import`',
    '- Rebuild this map from the JSON files (overwrites edits in this file): `pnpm content:export`',
    '',
    '## Contents',
    '',
  ]

  PARTS.forEach((part, partIndex) => {
    const partTitle = `Part ${partIndex + 1}: ${part.title}`
    lines.push(`- [${partTitle}](#${headingSlug(partTitle)})`)

    for (const key of part.keys) {
      const count = enLeaves.filter((leaf) => leaf.parts[0] === key).length
      const label = SECTION_LABELS[key]

      lines.push(
        `  - [\`${key}\`](#${headingSlug(key)}) — ${label} (${count} entries)`,
      )
    }
  })

  lines.push('', '---', '')

  PARTS.forEach((part, partIndex) => {
    const partTitle = `Part ${partIndex + 1}: ${part.title}`
    const partLeafCount = enLeaves.filter((leaf) =>
      part.keys.includes(leaf.parts[0]),
    ).length

    lines.push(
      `## ${partTitle}`,
      '',
      part.description,
      '',
      `**${partLeafCount.toLocaleString('en-US')} entries** across ${part.keys.length} sections.`,
      '',
    )

    for (const key of part.keys) {
      const sectionLeaves = enLeaves.filter((leaf) => leaf.parts[0] === key)

      lines.push(
        `### ${key}`,
        '',
        `${SECTION_LABELS[key]}.`,
        '',
        `${sectionLeaves.length.toLocaleString('en-US')} entries.`,
        '',
      )

      for (const leaf of sectionLeaves) {
        const arValue = arByPath.get(leaf.path)

        if (arValue === undefined) {
          throw new Error(`Missing Arabic translation for ${leaf.path}`)
        }

        lines.push(renderEntry(leaf.path, leaf.value, arValue))
      }
    }
  })

  return `${lines.join('\n').trimEnd()}\n`
}

function readTextBlock(lines, startIndex, context) {
  const openMatch = FENCE_OPEN_RE.exec(lines[startIndex])

  if (!openMatch) {
    throw new Error(
      `Expected a text fence for ${context} on line ${startIndex + 1}, found: ${JSON.stringify(lines[startIndex])}`,
    )
  }

  const fence = openMatch[1]
  const content = []

  for (let index = startIndex + 1; index < lines.length; index += 1) {
    if (lines[index] === fence) {
      return { value: content.join('\n'), nextIndex: index + 1 }
    }

    content.push(lines[index])
  }

  throw new Error(`Unclosed text fence for ${context}`)
}

function expectLine(lines, index, expected, context) {
  if (lines[index] !== expected) {
    throw new Error(
      `Expected ${JSON.stringify(expected)} for ${context} on line ${index + 1}, found: ${JSON.stringify(lines[index])}`,
    )
  }

  return index + 1
}

function skipBlankLines(lines, index) {
  let current = index

  while (current < lines.length && lines[current].trim() === '') {
    current += 1
  }

  return current
}

function parseMarkdown(markdown) {
  const lines = markdown.replace(/\r\n?/g, '\n').split('\n')
  const entries = new Map()
  let index = 0

  while (index < lines.length) {
    const entryMatch = ENTRY_RE.exec(lines[index])

    if (!entryMatch) {
      index += 1
      continue
    }

    const keyPath = entryMatch[1]
    const context = `entry ${keyPath}`

    if (entries.has(keyPath)) {
      throw new Error(`Duplicate entry for ${keyPath} on line ${index + 1}`)
    }

    index = skipBlankLines(lines, index + 1)
    index = expectLine(lines, index, '**English (en)**', context)
    index = skipBlankLines(lines, index)

    const enBlock = readTextBlock(lines, index, `${context} (en)`)
    index = skipBlankLines(lines, enBlock.nextIndex)
    index = expectLine(lines, index, '**Arabic (ar)**', context)
    index = skipBlankLines(lines, index)

    const arBlock = readTextBlock(lines, index, `${context} (ar)`)

    entries.set(keyPath, { en: enBlock.value, ar: arBlock.value })
    index = arBlock.nextIndex
  }

  return entries
}

function validateAndApply(markdown, enBase, arBase) {
  const entries = parseMarkdown(markdown)
  const allEnLeaves = walkStrings(enBase)
  const allArLeaves = walkStrings(arBase)
  const enLeaves = allEnLeaves.filter((leaf) => !isStructuralPath(leaf.path))
  const arLeaves = allArLeaves.filter((leaf) => !isStructuralPath(leaf.path))
  const enByPath = new Map(enLeaves.map((leaf) => [leaf.path, leaf]))
  const arByPath = new Map(arLeaves.map((leaf) => [leaf.path, leaf]))
  const errors = []

  if (allEnLeaves.length !== allArLeaves.length) {
    errors.push(
      `Base locale leaf counts differ: en=${allEnLeaves.length}, ar=${allArLeaves.length}`,
    )
  }

  const allEnPaths = new Set(allEnLeaves.map((leaf) => leaf.path))
  const allArPaths = new Set(allArLeaves.map((leaf) => leaf.path))

  for (const leaf of allEnLeaves) {
    if (!allArPaths.has(leaf.path)) {
      errors.push(`Arabic base locale is missing ${leaf.path}`)
    }
  }

  for (const leaf of allArLeaves) {
    if (!allEnPaths.has(leaf.path)) {
      errors.push(`English base locale is missing ${leaf.path}`)
    }
  }

  for (const keyPath of enByPath.keys()) {
    if (!entries.has(keyPath)) {
      errors.push(`Content map is missing ${keyPath}`)
    }
  }

  for (const keyPath of entries.keys()) {
    if (!enByPath.has(keyPath)) {
      errors.push(`Content map contains unknown key ${keyPath}`)
    }
  }

  if (errors.length > 0) {
    throw new Error(errors.join('\n'))
  }

  const enChanges = []
  const arChanges = []

  for (const entry of enLeaves) {
    const edited = entries.get(entry.path)
    const baseAr = arByPath.get(entry.path)
    const baseEnPlaceholders = placeholderList(entry.value)
    const baseArPlaceholders = placeholderList(baseAr.value)

    if (edited.en.length === 0) {
      errors.push(`English text for ${entry.path} is empty`)
    }

    if (edited.ar.length === 0) {
      errors.push(`Arabic text for ${entry.path} is empty`)
    }

    const editedEnPlaceholders = placeholderList(edited.en)
    const editedArPlaceholders = placeholderList(edited.ar)

    if (!sameList(editedEnPlaceholders, baseEnPlaceholders)) {
      errors.push(
        `English placeholders changed for ${entry.path}: expected ${baseEnPlaceholders.join(', ') || '(none)'}, found ${editedEnPlaceholders.join(', ') || '(none)'}`,
      )
    }

    if (!sameList(editedArPlaceholders, baseArPlaceholders)) {
      errors.push(
        `Arabic placeholders changed for ${entry.path}: expected ${baseArPlaceholders.join(', ') || '(none)'}, found ${editedArPlaceholders.join(', ') || '(none)'}`,
      )
    }

    if (edited.en !== entry.value) {
      enChanges.push({ path: entry.path, value: edited.en })
    }

    if (edited.ar !== baseAr.value) {
      arChanges.push({ path: entry.path, value: edited.ar })
    }
  }

  if (errors.length > 0) {
    throw new Error(errors.join('\n'))
  }

  for (const change of enChanges) {
    setAtParts(enBase, enByPath.get(change.path).parts, change.value)
  }

  for (const change of arChanges) {
    setAtParts(arBase, arByPath.get(change.path).parts, change.value)
  }

  return { entries, enChanges, arChanges }
}

function exportMap() {
  const en = readLocale(EN_PATH)
  const ar = readLocale(AR_PATH)
  const markdown = buildMarkdown(en, ar)
  const entries = parseMarkdown(markdown)
  const enLeaves = walkStrings(en).filter(
    (leaf) => !isStructuralPath(leaf.path),
  )
  const arLeaves = new Map(
    walkStrings(ar)
      .filter((leaf) => !isStructuralPath(leaf.path))
      .map((leaf) => [leaf.path, leaf.value]),
  )

  for (const leaf of enLeaves) {
    const parsed = entries.get(leaf.path)

    if (!parsed) {
      throw new Error(`Generated map is missing ${leaf.path}`)
    }

    if (parsed.en !== leaf.value || parsed.ar !== arLeaves.get(leaf.path)) {
      throw new Error(
        `Generated map failed round-trip validation for ${leaf.path}`,
      )
    }
  }

  if (entries.size !== enLeaves.length) {
    throw new Error(
      `Generated map has ${entries.size} entries, expected ${enLeaves.length}`,
    )
  }

  fs.writeFileSync(MAP_PATH, markdown)
  console.log(
    `Wrote ${path.relative(ROOT, MAP_PATH)} (${entries.size.toLocaleString('en-US')} entries).`,
  )
}

function checkMap() {
  const enBase = readLocale(EN_PATH)
  const arBase = readLocale(AR_PATH)
  const markdown = fs.readFileSync(MAP_PATH, 'utf8')
  const { entries, enChanges, arChanges } = validateAndApply(
    markdown,
    enBase,
    arBase,
  )

  console.log(
    `Content map is valid (${entries.size.toLocaleString('en-US')} entries). Pending edits: ${enChanges.length} English, ${arChanges.length} Arabic.`,
  )
}

function importMap() {
  const enBase = readLocale(EN_PATH)
  const arBase = readLocale(AR_PATH)
  const markdown = fs.readFileSync(MAP_PATH, 'utf8')
  const { entries, enChanges, arChanges } = validateAndApply(
    markdown,
    enBase,
    arBase,
  )

  if (enChanges.length > 0) {
    fs.writeFileSync(EN_PATH, `${JSON.stringify(enBase, null, 2)}\n`)
  }

  if (arChanges.length > 0) {
    fs.writeFileSync(AR_PATH, `${JSON.stringify(arBase, null, 2)}\n`)
  }

  console.log(
    `Imported ${entries.size.toLocaleString('en-US')} entries. Updated ${enChanges.length} English and ${arChanges.length} Arabic strings.`,
  )
}

function main() {
  const command = parseArgs(process.argv.slice(2))

  if (command === 'export') {
    exportMap()
    return
  }

  if (command === 'import') {
    importMap()
    return
  }

  checkMap()
}

try {
  main()
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error))
  process.exit(1)
}
