# Multilingual Products & Reviews Content Architecture

## 1. Architecture Overview

We use three systems with distinct responsibilities:

- **PostgreSQL (Drizzle ORM):** Source of truth for entities, translations, metadata, publication states, and long-form Markdown content.
- **Server-side Markdown renderer:** Renders stored Markdown to HTML with `markdown-it` for pages and API responses.
- **Nuxt i18n:** Handles application interface localization (navigation, buttons, labels, validation messages, etc.).

Nuxt i18n must not be used to manage product or review content translations.

There is no filesystem-backed content collection. Nuxt Content and Nuxt Studio are not used; all editorial content is stored in and read from PostgreSQL.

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
| brand | String | Required (stored as text) |
| status | Boolean | Default true (active) |
| image_media_id | Media ID | Nullable; shared R2 media reference |

Product categories are many-to-many through `product_categories (product_id, category_id)`; there is no single category column on `products`. Product images use the shared `media` table; products may also be linked through category forms. Product creation, detail, and archive screens are currently planned; the existing admin product edit screen edits translations, Markdown content, and image selection.

### `product_translations`

Stores localized product information and detailed Markdown content.

| Field | Type | Constraints |
|---|---|---|
| id | Key | Primary key |
| product_id | Product ID | Foreign key |
| locale | String | Required |
| name | String | Required |
| slug | String | Required |
| description | Text | Description text; public cards show an excerpt derived from it |
| content | Text | Nullable Markdown |

Constraints:
- Unique `(product_id, locale)`.
- Unique `(locale, slug)`.
- `content` is nullable because a product can have basic translated information without detailed Markdown content.

### Product content responsibilities

PostgreSQL stores all product content:
- Name
- Slug
- Brand
- Category
- Short description
- Detailed Markdown content (usage instructions, use cases, disclaimers, references, etc.)

Basic product information is not duplicated inside the Markdown content.

---

## 3. Reviews / Blogs

A review is a single entity with independently managed translations and a shared publication lifecycle.

### `reviews`

Stores language-independent article information and publication state.

| Field | Type | Constraints |
|---|---|---|
| id | Key | Primary key |
| created_at | Date | Required |
| created_by | User ID | Required |
| updated_at | Date | Required |
| updated_by | User ID | Required |
| cover_image_url | String | Nullable legacy external URL fallback |
| cover_media_id | Media ID | Nullable; shared R2 cover image reference |
| status | Enum | `draft`, `published`, `archived` (default `draft`) |
| published_at | Date | Nullable |
| published_by | User ID | Nullable |

Constraints:
- A published review MUST have both `published_at` and `published_by`.
- Draft and archived reviews must not be publicly accessible.

### `review_translations`

Stores localized article information and editorial Markdown content.

| Field | Type | Constraints |
|---|---|---|
| id | Key | Primary key |
| review_id | Review ID | Foreign key |
| locale | String | Required |
| title | String | Required |
| slug | String | Required |
| description | Text | Required |
| content | Text | Required Markdown |

Constraints:
- Unique `(review_id, locale)`.
- Unique `(locale, slug)`.
- `content` is required for review translations.

### Publication lifecycle

Publication status belongs to the review entity, not to an individual translation.

- New reviews start as `draft`.
- Publishing requires a complete English translation because English is the fallback locale; additional translations are optional.
- A published review is publicly visible in every supported locale. A locale without its own translation reads the English fallback and exposes that fallback in the interface.
- Archiving hides the review from all public endpoints without deleting its translations.
- A published review cannot be saved without its English translation.
- A missing translation means no corresponding `review_translations` record exists.

---

## 4. Content Storage and Rendering

Long-form content is stored as Markdown text on the translation row itself (`product_translations.content`, `review_translations.content`). There are no content files, content paths, or build-time content indexes.

### Markdown guidelines

- Content is stored as authored Markdown; metadata such as titles, slugs, and short descriptions stays in structured columns.
- The page renders the entity title as `h1`. Before rendering, ATX heading levels are normalized so the document's top-most heading renders as `h2` and deeper headings keep their relative hierarchy. Headings inside fenced code blocks are untouched.
- Raw HTML in Markdown is disabled. The renderer escapes HTML and only emits the structured elements it understands.
- Rendered HTML is returned from server endpoints; pages insert it into a prose container. Markdown is rendered on the server, not in the browser.

### Content editing

- **Admin product page (`/admin/products/[id]/edit`):** Staff with `products_update` edit each translation's name, slug, description, and detailed Markdown content, plus the media-library product image. Saving replaces the submitted translation set and stores normalized content on the translation rows. Product category associations are managed from the category create/edit screens.
- **Public product page:** Staff with `products_update` see a pin icon on the detailed content section. It opens an inline rich editor for the resolved translation's Markdown only through `GET/PUT /api/admin/products/[id]/content`. Product metadata (name, slug, description, image) is changed only on the admin product page.
- Both editor surfaces use the Nuxt UI rich editor (`UEditor` / `MarkdownEditor`), which reads and writes Markdown. They call server endpoints that enforce `products_update` and validate input with Zod.
- **Admin review pages (`/admin/reviews/create`, `/admin/reviews/[id]/edit`):** Staff with `reviews_update` edit each translation's title, slug, description, and Markdown content, together with the review's shared metadata, media-library cover image, categories, and related products. Publishing and archiving are separate status actions protected by `reviews_update` and `reviews_archive`.
- **Public review page:** Staff with `reviews_update` see a pen control on the published review detail page that links to the review's administrative edit page (`/admin/reviews/[id]/edit`), where all translations, metadata, and relations are edited.
- Product creation/detail/archive pages and public catalogue search/category filtering remain planned; product listing currently provides client-side search across SKU, brand, and translations.
- Empty or whitespace-only product content is stored as `NULL`, which hides the detailed content section on public pages.
- Review translation content is required and non-empty whenever that translation exists.

### Content resolution

### Products

When requesting a product in a particular locale:

1. Resolve the current locale using Nuxt i18n.
2. Retrieve the corresponding `product_translations` record, falling back to English when the active translation is missing.
3. Read the resolved translation's `content`.
4. If content is present, normalize headings and render the Markdown to HTML on the server.
5. If content is null or empty, render the product without its detailed content.

Missing detailed content must not prevent the product from being displayed.

### Reviews

When requesting a review:

1. Resolve the active locale using Nuxt i18n.
2. Find the review by the slug in the active translation or the English fallback translation.
3. Verify that the parent review has status `published`.
4. Resolve the active translation when present, otherwise fall back to the English translation.
5. Read the resolved translation's `content`, normalize headings, and render the Markdown to HTML on the server.
6. Return the localized title, slug, and description, categories, and related active products; render the article with a clear fallback indication when the English translation is used.

Draft and archived reviews must never be accessible through public endpoints, and products must not include reviews that are not published.

---

## 5. Important Business Rules

1. Every product and review can have zero or more translations.
2. Each entity can have at most one translation per locale.
3. Slugs must be unique within their locale, not globally.
4. Product and review translations are independent.
5. Publishing or archiving a review applies to all of its translations; it does not delete or rewrite them.
6. A published review requires `published_at` and `published_by`, and must retain its complete English translation.
7. Product detailed content is optional; review translation content is required.
8. Markdown content is stored on the translation row, keyed by the stable entity relationship, never by slug.
9. Changing a slug must not require moving or renaming content.
10. The database is the source of truth for publication, public visibility, and content.
11. Draft and archived reviews, archived products, and archived categories must not be publicly accessible. Product images and review covers resolve from media references (with legacy external URL fallback for review covers); deleting in-use media is blocked with `409 MEDIA_IN_USE`.
12. When a translation is missing, resolve the active locale to English as the documented fallback and indicate the fallback in the interface rather than showing blank content.

---

## 6. Implementation Expectations

- Implement schemas using Drizzle ORM and PostgreSQL.
- Use proper foreign keys, indexes, unique constraints, and enums.
- Keep translation logic reusable rather than duplicating it between products and reviews.
- Validate locale values against the application's supported locales.
- Enforce publication invariants at the application/database level.
- Prevent public access to unpublished or archived content.
- Keep content resolution separate from UI rendering.
- Avoid unnecessary duplication between structured columns and Markdown.
- Preserve existing project architecture and conventions.

**Do not implement unrelated functionality or redesign the existing application architecture as part of this task.**
