# Multilingual Products & Reviews Content Architecture

## 1. Architecture Overview

We use three separate systems with distinct responsibilities:

- **PostgreSQL (Drizzle ORM):** Source of truth for entities, translations, metadata, relationships, and publication states.
- **Nuxt Content:** Stores and renders long-form Markdown content.
- **Nuxt i18n:** Handles application interface localization (navigation, buttons, labels, validation messages, etc.).

Nuxt i18n must not be used to manage product or review content translations.

### Core principle

One entity can have multiple translations, but translations are independent records.

An entity does not need to have every supported language. Missing translations are represented by missing database records, not empty placeholder records.

---

## 2. Products

### `products`

Stores language-independent product information.

| Field | Type | Constraints |
|---|---|---|
| id | Key | Primary key |
| created_at | Date | Required |
| updated_at | Date | Required |
| created_by | User ID | Required |
| sku | String | Unique, required |
| brand | Brand ID | Required |
| category | Category ID | Required |
| status | Boolean | Default true (active) |

Brand and category should reference their respective entities rather than storing arbitrary strings.

### `product_translations`

Stores localized product information.

| Field | Type | Constraints |
|---|---|---|
| id | Key | Primary key |
| product_id | Product ID | Foreign key |
| locale | String | Required |
| name | String | Required |
| slug | String | Required |
| description | Text | Short description |
| content_path | String | Nullable |

Constraints:
- Unique `(product_id, locale)`.
- Unique `(locale, slug)`.
- `content_path` is nullable because a product can have basic translated information without detailed Markdown content.

### Product content responsibilities

PostgreSQL:
- Name
- Slug
- Brand
- Category
- Short description

Nuxt Content:
- Detailed description
- Usage instructions
- Use cases
- Disclaimers
- References

Do not duplicate basic product information inside Markdown files.

---

## 3. Reviews / Blogs

A review is a single entity with independently managed translations.

### `reviews`

Stores language-independent article information.

| Field | Type | Constraints |
|---|---|---|
| id | Key | Primary key |
| created_at | Date | Required |
| created_by | User ID | Required |
| updated_at | Date | Required |
| updated_by | User ID | Required |
| status | Enum | `active`, `archived` |

Publication status is intentionally not stored here. Publication is managed independently for each translation.

### `review_translations`

Stores localized article information and publication state.

| Field | Type | Constraints |
|---|---|---|
| id | Key | Primary key |
| review_id | Review ID | Foreign key |
| locale | String | Required |
| title | String | Required |
| slug | String | Required |
| description | Text | Required |
| cover_image_url | String | Nullable |
| content_path | String | Required |
| status | Enum | `draft`, `published`, `archived` |
| created_at | Date | Required |
| updated_at | Date | Required |
| published_at | Date | Nullable |
| published_by | User ID | Nullable |

Constraints:
- Unique `(review_id, locale)`.
- Unique `(locale, slug)`.
- A published translation MUST have both `published_at` and `published_by`.
- Draft and archived translations must not be publicly accessible.

### Independent publication

Each language has its own publication lifecycle.

Examples:

| Review | English | Arabic |
|---|---|---|
| Review A | Published | Draft |
| Review B | Published | Missing |
| Review C | Draft | Published |
| Review D | Archived | Archived |

Publishing one translation must never automatically publish another translation.

A missing translation means no corresponding `review_translations` record exists.

---

## 4. Nuxt Content Directory Structure

Use stable entity IDs as directory names, not slugs.

```text
content/
├── products/
│   ├── product-id-001/
│   │   ├── en.md
│   │   └── ar.md
│   └── product-id-002/
│       └── en.md
│
└── reviews/
    ├── review-id-001/
    │   ├── en.md
    │   └── ar.md
    └── review-id-002/
        └── en.md
```

The `content_path` column stores the relative path to the corresponding Markdown document.

Example:

```text
products/product-id-001/en.md
reviews/review-id-001/ar.md
```

Product content paths are nullable. Review translation content paths are required.

### Markdown content

Use `##` as the highest heading inside Markdown: the page already renders the entity title as `h1`. Heading levels are normalized during content processing so the document's top-most heading renders as `h2` and deeper headings keep their relative hierarchy.

Markdown files contain long-form content only.

Example:

```markdown
# How to use

...

# Use cases

...

# Disclaimers

...

# References

...
```

Do not duplicate titles, slugs, short descriptions, or other database-managed metadata inside Markdown unless required by the chosen Nuxt Content implementation.

---

## 5. Content Resolution

### Products

When requesting a product in a particular locale:

1. Resolve the current locale using Nuxt i18n.
2. Retrieve the corresponding `product_translations` record.
3. Retrieve the product's `content_path`.
4. If `content_path` exists, load the Markdown document through Nuxt Content.
5. If the content path is null or the document is unavailable, render the product without its detailed content.

Missing detailed content must not prevent the product from being displayed.

### Reviews

When requesting a review:

1. Resolve the review translation using `(locale, slug)`.
2. Verify that the parent review is active.
3. Verify that the translation status is `published`.
4. Retrieve the corresponding Markdown document.
5. Render the article.

Draft and archived translations must never be accessible through public endpoints.

---

## 6. Important Business Rules

1. Every product and review can have zero or more translations.
2. Each entity can have at most one translation per locale.
3. Slugs must be unique within their locale, not globally.
4. Product and review translations are independent.
5. Publishing a translation does not affect other translations.
6. A published review translation requires `published_at` and `published_by`.
7. Product detailed content is optional.
8. Markdown content is associated with stable entity IDs, never slugs.
9. Changing a slug must not require moving or renaming a Markdown file.
10. The database is the source of truth for publication and public visibility.
11. Archived parent entities must not be publicly accessible, regardless of translation status.
12. Do not automatically fall back to another language when a translation is missing. Return the available localized basic information or an appropriate not-found response according to the endpoint's requirements.

---

## 7. Content Storage and Synchronization

Nuxt Content is filesystem-based, so Markdown files must be indexed and available to the application.

The implementation must account for:
- Creating Markdown files.
- Editing Markdown files.
- Deleting Markdown files.
- Updating database `content_path` references.
- Keeping Nuxt Content's index synchronized with the files.
- Ensuring content survives deployments and restarts.

**Important implementation consideration:**

If the admin panel will dynamically create and edit Markdown content at runtime, the implementation must provide a persistent storage and indexing strategy. Do not assume that modifying files at runtime automatically updates Nuxt Content's index.

Possible approaches:
- Git-managed Markdown with deployment/rebuild.
- Runtime-managed Markdown with persistent storage and index refresh.
- Database-managed Markdown with a separate Markdown renderer instead of Nuxt Content.

Do not silently introduce a runtime storage mechanism without documenting the decision.

**Current implementation:** Markdown is Git-managed under `content/` and edited through Nuxt Studio. Nuxt Content indexes it during development and at build time; the application does not write content files at runtime. Because Studio addresses documents by their content path, product content paths are redirected to the canonical localized product slug when previewed.

---

## 8. Implementation Expectations

- Implement schemas using Drizzle ORM and PostgreSQL.
- Use proper foreign keys, indexes, unique constraints, and enums.
- Keep translation logic reusable rather than duplicating it between products and reviews.
- Validate locale values against the application's supported locales.
- Enforce publication invariants at the application/database level.
- Prevent public access to unpublished or archived content.
- Keep content resolution separate from UI rendering.
- Avoid unnecessary duplication between PostgreSQL and Markdown.
- Preserve existing project architecture and conventions.

**Do not implement unrelated functionality or redesign the existing application architecture as part of this task.**
