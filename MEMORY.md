# Project Memory

Last updated: 2026-12-22

This is a concise project-state snapshot for future LLMs and coding agents. It is not a replacement for the authoritative guides.

## Read the guides first

Read `AGENTS.md` for working rules, then consult the relevant documents in **`Architecture/`** for the subject being implemented:

- `Architecture/Initialization.md` — technical foundation and development rules
- `Architecture/Features.md` — feature requirements and phased priorities
- `Architecture/Data Model.md` — authoritative database model
- `Architecture/Structure.md` — planned pages and routes
- `Architecture/Processes/Product Verification.md` — verification-engine specification
- `Architecture/Component Sketches/` — feature-specific interface sketches

Do not infer complete business requirements from this memory file.

## Current milestone

**Phase 1 foundation and database, Phase 2 authentication and RBAC administration, the navigation shell, the public product pages, production batches/items/segments, the verification engine (verification flow, claims and loyalty points, printer exports, individual unit invalidations, segment deactivation, reserve-code assignments/replacements, and administrative verification/claim/invalidation listings and segment management pages), multilingual product content, the editorial reviews feature (public browsing/search/category filter/detail with related products and fallback indication, plus admin create/edit/publish/archive/delete), category administration/public category pages, latest-three category review suggestions on product pages, in-app notifications, administrative announcements, the R2-backed media library (media manager, local R2 simulator, product/review image pickers), public API rate limiting (with a two-minute OTP resend cooldown and verification failure lockouts), self-service profiles for staff and customers (name/job title updates, OTP-validated email/phone changes, and staff-only media-backed profile pictures), and the loyalty shop (admin shop overview/items/stock/orders/inventory/transactions and customer shop browsing/checkout/orders/inventory/points ledger) are complete. Next up are remaining administrative/reporting items: admin product create/detail/archive, batch/item editing, global segments listing, public product search/filter, customer claims page, per-user admin activity subpages, and global reports.**

The repository began as the minimal Nuxt starter. The foundation was added without recreating the application.

| Area                              | State                                                                            | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| --------------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nuxt and TypeScript               | Initialized                                                                      | Nuxt 4 application with Vue and TypeScript                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Nuxt UI and styling               | Initialized                                                                      | Nuxt UI, Tailwind CSS, semantic colors, and a basic app shell                                                                                                                                                                                                                                                                                                                                                                                               |
| Icons                             | Initialized                                                                      | Lucide is bundled locally through `@iconify-json/lucide`                                                                                                                                                                                                                                                                                                                                                                                                    |
| Localization                      | Initialized                                                                      | English and Arabic messages, localized routes, language switching, and date/number formats                                                                                                                                                                                                                                                                                                                                                                  |
| RTL/LTR                           | Initialized and smoke-tested                                                     | English is LTR; Arabic is RTL                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Environment validation            | Initialized                                                                      | Zod schema validated during Nitro startup                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Linting and formatting            | Initialized                                                                      | Nuxt ESLint, Prettier integration, and Nuxt UI Tailwind rules                                                                                                                                                                                                                                                                                                                                                                                               |
| Typechecking and build            | Initialized and passing                                                          | Package scripts are available                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Custom commit script              | Initialized                                                                      | Runs lint, typecheck, and build before Git commit                                                                                                                                                                                                                                                                                                                                                                                                           |
| PostgreSQL/Drizzle                | Initialized and migrated                                                         | Full schema from `Architecture/Data Model.md`; initial migration applied to local DB                                                                                                                                                                                                                                                                                                                                                                        |
| Permission registry               | Initialized                                                                      | `shared/permissions.ts` is the single source of truth for permission keys                                                                                                                                                                                                                                                                                                                                                                                   |
| Authentication/authorization      | Initialized and smoke-tested                                                     | OTP login, sealed sessions, root user, route guards, permission-aware navigation, role and staff-user administration                                                                                                                                                                                                                                                                                                                                        |
| Public product pages              | Implemented and verified                                                         | Catalogue with infinite scroll, product detail page, English fallback, keyset paging                                                                                                                                                                                                                                                                                                                                                                        |
| Product and production features   | Batch and segment tools in place                                                 | Public product pages, batches, items page, item deletion, segment deactivation, and product translation/content/image editing done; product creation/detail/archive, batch/item editing, admin segments listing, and catalogue search/filtering pending                                                                                                                                                                                                     |
| Verification and loyalty features | Verification, claims, loyalty, shop, inventory, and ledger done                  | AES-FF1/HKDF verification, public verify page, phone-OTP claiming, transactional points, QR/security-code ZIP exports, unit invalidations, segment deactivation, reserve-code replacements, admin verification/claim/invalidation/segment pages, loyalty shop items/orders/refunds/inventory/stock/ledger, customer shop/orders/inventory/transactions, and self-service profiles complete                                                                  |
| Editorial content                 | Database-backed product content, reviews, categories, and announcements complete | Markdown stored on translation rows in PostgreSQL, rendered server-side with `markdown-it`, Nuxt UI rich editor for admin and inline product-page editing; review listing, search, category filtering, detail, related products, publication lifecycle, fallback indication, admin category CRUD/translations/associations/archive/delete, public category pages with products and reviews sections, in-app notifications, and admin announcements complete |
| Cloudflare R2                     | Media library implemented with local simulator                                   | S3-compatible R2 integration, local `pnpm r2:start/stop/status` simulator, `/admin/media` library (upload, size/dimension validation, title/alt, search, edit, delete protection), media picker in product/review forms, public product/review images                                                                                                                                                                                                       |

Permission verification on 2026-12-19 (29 live checks, temporary role/staff rows removed afterward) confirmed: all protected admin APIs reject unauthenticated requests with `401 AUTH_REQUIRED` and unauthorized staff/customers with `403 AUTH_FORBIDDEN`; role permission changes, user suspension, and customer denial apply immediately on existing sessions; staff page guards enforce `products_read`, `products_update`, `batches_read`, and `batches_create` with SSR redirects to `/admin`; root bypasses frontend and backend checks; stale SSR sessions refresh permissions and the sealed cookie from `/api/auth/me` on navigation without re-login; and the product listing hides edit links without `products_update`.

Users and Roles administration was implemented on 2026-12-19: role CRUD (`server/services/admin-roles.ts`, `server/api/admin/roles/`), staff-user CRUD (`server/services/admin-users.ts`, `server/api/admin/users/`), and localized pages under `app/pages/admin/{roles,users}/`. The local database now has three seeded roles and staff accounts: `Platform Manager` (level 80, all permissions; Nourah Al-Harbi), `Catalog Editor` (level 40; Omar Al-Qahtani), and `Operations Coordinator` (level 20; Layla Al-Zahrani). A staff member signs in with an email OTP.

RBAC administration was verified on 2026-12-19 (121 API assertions plus 64 browser checks; temporary role/user rows removed afterward):

- API: unauthenticated `401`, customers and staff without the permission `403`; role label/email uniqueness `409`; missing role `404`; role deletion blocked with `409 ROLES_IN_USE` while assigned; user deletion blocked with `409 USERS_HAS_RECORDS` when related history exists; customers cannot be assigned roles; self status/delete protections.
- Hierarchy: non-root actors cannot manage roles at or above their own level (including their own role), cannot create or move roles to their own level, cannot grant permissions they lack, cannot assign roles above their level or with unowned permissions, and cannot modify same/higher-level, root, or self users. Root bypasses ordinary hierarchy checks.
- Browser (headless Chrome via CDP): English/Arabic/RTL pages for role and user lists, details, create, and edit; hierarchy-aware buttons (manager cannot edit its own level-80 role but can edit level-40; manager cannot edit root or self; `users_read`-only staff sees no create/edit/status controls and is redirected from edit pages); delete modal warns when a role is in use; no horizontal overflow on any of the 16 role/user pages at 390px width.
- `USelect` items must not use an empty string as a value (the role pickers now use a `NO_ROLE` sentinel mapped to `null`).

## Important foundation files

- `nuxt.config.ts` — Nuxt modules, UI integration, and i18n setup
- `app/app.vue` — `UApp`, localized document attributes, layout, and route announcer
- `app/app.config.ts` — Nuxt UI color aliases
- `app/assets/css/main.css` — Tailwind and Nuxt UI entry point
- `app/layouts/default.vue` — application shell: persistent top bar plus sidebar workspace when signed in, public header otherwise
- `app/layouts/auth.vue` — minimal login layout
- `app/components/AppHeader.vue` — public top navigation with theme/locale controls and mobile menu
- `app/components/AppTopBar.vue` — signed-in top bar: menu/toggle, brand, notifications bell, user menu
- `app/components/AppSidebarNav.vue` — signed-in navigation with a Settings section (theme and language)
- `app/components/AppBrand.vue`, `app/components/AppUserMenu.vue` — shared brand link and user dropdown (notifications, workspace, logout)
- `app/composables/useAuthDisplay.ts`, `app/composables/useLogout.ts`, `app/composables/useSidebarCollapsed.ts` — shared display, logout, and persisted sidebar state
- `app/components/PagePlaceholder.vue` — shared placeholder for routes not implemented yet
- `app/composables/usePermissions.ts` — root-aware frontend permission checks
- `app/composables/useAppNavigation.ts` — public, customer, and permission-filtered staff navigation
- `app/middleware/auth.ts`, `app/middleware/staff.ts`, `app/middleware/guest.ts` — protected-route and login guards
- `app/middleware/auth-refresh.global.ts`, `app/middleware/permission.global.ts`, `app/types/page-meta.d.ts` — session refresh from `/api/auth/me` and permission-aware page guards (`requiredPermission`)
- `app/pages/login.vue` — OTP request/verify flow with redirect handling
- `app/pages/admin.vue`, `app/pages/account.vue`, `app/pages/notifications.vue` — protected route parents/pages
- `server/api/auth/request-otp.post.ts`, `server/api/auth/verify-otp.post.ts`, `server/api/auth/me.get.ts` — authentication API
- `server/services/auth.ts`, `server/services/auth-otp.ts` — user/session serialization and in-memory OTP challenges (login, claim, and profile identifier-change challenges)
- `server/services/profile.ts`, `server/api/profile/`, `shared/types/profile.ts`, `shared/validation/profile.ts`, `app/pages/account/profile.vue` — self-service profile viewing/updating, OTP-gated email/phone changes, and staff-only media profile pictures
- `server/services/shop.ts`, `server/services/admin-shop.ts`, `server/services/admin-shop-items.ts`, `server/api/shop/`, `server/api/account/{inventory,transactions}/`, `server/api/admin/shop/`, `shared/types/shop.ts`, `shared/validation/shop.ts` — loyalty shop item CRUD/translations/stock, atomic redemption/refund flows, customer inventory and orders, admin inventory/ledger/manual adjustments, and permission checks
- `app/components/ShopItemImage.vue`, `app/components/AdminShopItemForm.vue`, `app/pages/shop/`, `app/pages/account/{inventory,transactions}.vue`, `app/pages/admin/shop/` — localized customer/admin loyalty shop interfaces
- `server/services/email.ts`, `server/utils/request-locale.ts`, `shared/config/email.ts` — localized OTP emails, SMTP transport, optional DKIM signing, and request locale detection
- `scripts/generate-mail-dns.ts` — generates a fresh DKIM key and prints SPF/DKIM/DMARC TXT records (`pnpm mail:dns`)
- `server/utils/auth.ts` — `requireAuth()` and `requirePermission()`
- `shared/utils/auth.ts`, `shared/validation/auth.ts`, `shared/types/auth.ts` — shared identifier normalization, schemas, and session types
- `shared/types/auth-session.d.ts` — augments `nuxt-auth-utils` session user
- `scripts/create-root-user.ts` — creates or refreshes the local root test account
- `scripts/seed-demo-products.ts` — idempotent local demo catalogue (`pnpm db:seed:demo-products`, `-- --clean` to remove)
- `app/components/LocaleSwitcher.vue` — locale switching through `setLocale()`
- `app/pages/index.vue` — localized foundation status page
- `app/pages/products/index.vue`, `app/pages/products/[slug].vue` — public catalogue and product page
- `app/components/ProductCard.vue`, `app/components/ProductImage.vue` — vertical product card and image with placeholder fallback for R2-backed media URLs
- `app/composables/usePublicProducts.ts`, `app/composables/useInfiniteScroll.ts` — first page through `useFetch`, later pages appended on scroll
- `server/services/products.ts` — public product queries with the English fallback
- `server/api/products/index.get.ts`, `server/api/products/[slug].get.ts` — public product API
- `server/utils/cursor.ts` — keyset cursors for `(created_at, id)` ordering
- `shared/types/products.ts`, `shared/validation/products.ts`, `shared/utils/text.ts` — public product contracts, schemas, and excerpt helper
- `shared/config/verification.ts` — verification constants from the Product Verification guide, including the current key and algorithm versions
- `shared/utils/verification.ts`, `shared/validation/verification.ts` — reserve/code quantity calculation and verification request schemas
- `server/utils/verification-crypto.ts` — vetted AES-FF1 security-code generation/decryption with HKDF-SHA256 per-segment keys
- `server/services/verifications.ts` — basic verification flow, product info lookup, history checks, and attempt recording
- `server/api/verify/[segmentId].post.ts`, `server/api/verify/[segmentId].get.ts` — public verification endpoint and basic product-info endpoint
- `server/services/claims.ts` — claim eligibility checks and transactional provisional-customer/claim/loyalty creation
- `server/api/claims/request-otp.post.ts`, `server/api/claims/verify-otp.post.ts`, `shared/validation/claims.ts` — public phone-OTP claim endpoints and schemas
- `server/services/code-exports.ts` — deterministic security-code CSV generation and SVG QR generation for one segment or all item segments
- `server/api/admin/items/[id]/codes.get.ts`, `server/api/admin/segments/[id]/codes.get.ts` — printer-export APIs guarded by `batches_generate_tokens`
- `app/composables/useCodeExport.ts` — downloads server-generated QR/code responses and bundles them into ZIP archives with JSZip
- `shared/types/code-export.ts` — code-export response contracts
- `app/pages/verify/[segmentId].vue` — public verification page with localized results and the phone → OTP claim form
- `shared/utils/segments.ts`, `shared/validation/batches.ts`, `shared/validation/locale.ts` — segment splitting and batch/locale schemas
- `server/services/batches.ts` — batch list, detail, creation, and item creation with segment generation
- `server/api/admin/batches/` — batch API guarded by `requirePermission()` (`batches_read`, `batches_create`, `batches_update`)
- `server/utils/db-error.ts` — `isUniqueViolation()` for turning unique constraints into API errors
- `app/pages/admin/batches/index.vue`, `create.vue`, `[id].vue` — batch card list, creation form, and detail page with the add-product form and item links
- `app/pages/admin/items/[id].vue` — item details with its segments, reference counts, item deletion, and segment deactivation controls
- `server/services/items.ts` — item detail query with segment reference counts and item deletion with history and archived-batch checks
- `server/services/segments.ts` — segment deactivation with row lock
- `server/api/admin/items/[id].get.ts`, `server/api/admin/items/[id].delete.ts`, `server/api/admin/segments/[id]/deactivate.post.ts` — item/segment APIs guarded by `batches_read`, `batches_update`, and `tokens_revoke`
- `app/composables/useApiError.ts` — maps stable API error codes to localized messages
- `app/components/MarkdownEditor.vue` — reusable Nuxt UI `UEditor` wrapper with localized toolbar, emits Markdown, and follows locale direction
- `server/utils/markdown.ts` — Markdown heading normalization and server-side `markdown-it` rendering with raw HTML disabled
- `app/pages/admin/products/index.vue`, `app/pages/admin/products/[id]/edit.vue` — product content listing and per-locale translation/content editor
- `server/api/admin/products/`, `server/services/admin-products.ts` — permission-guarded product content APIs and translation/content persistence, including inline content GET/PUT endpoints
- `shared/types/reviews.ts`, `shared/types/categories.ts`, `shared/validation/reviews.ts`, `shared/validation/categories.ts` — public/admin review and category contracts, schemas, and limits
- `server/utils/localized.ts`, `server/services/categories.ts`, `server/api/categories/` — shared active-locale → English translation helpers, public category listing, and public category detail with products/published reviews
- `server/services/admin-categories.ts`, `server/api/admin/categories/` — permission-guarded admin category CRUD, translation/association validation, option lists, archive/delete, and relation counts
- `app/components/AdminCategoryForm.vue` — admin category form for localized name/slug/description plus linked products and reviews
- `app/pages/categories/[slug].vue` — public localized category page with products and reviews sections and fallback indication
- `app/pages/admin/categories/index.vue`, `create.vue`, `[id]/index.vue`, `[id]/edit.vue` — admin category list, create, detail/status actions, and edit screens
- `server/services/reviews.ts`, `server/api/reviews/` — public published-review listing, search, category filter, detail, fallback resolution, and related active products
- `server/services/admin-reviews.ts`, `server/api/admin/reviews/` — permission-guarded admin review CRUD, relation validation, publish/archive/delete, and option lists
- `app/components/AdminReviewForm.vue`, `app/components/ReviewCover.vue` — admin review form and cover image with placeholder fallback
- `app/pages/reviews/index.vue`, `app/pages/reviews/[slug].vue` — public reviews listing/filtering and detail/related-products pages with fallback indication
- `app/pages/admin/reviews/index.vue`, `create.vue`, `[id]/index.vue`, `[id]/edit.vue` — admin review list, create, detail/status actions, and edit screens
- `app/assets/css/editorial.css` — shared long-form Markdown typography
- `shared/config/locales.ts` — single source of truth for locale metadata and validation
- `localization/en.json` — English UI messages
- `localization/ar.json` — Arabic UI messages
- `localization/i18n.config.ts` — fallback behavior and date/number formats
- `server/utils/env.ts` — the only application location accessing `process.env`
- `server/plugins/env.ts` — fail-fast environment validation during server initialization
- `server/db/index.ts` — lazy PostgreSQL connection and Drizzle client
- `server/db/schema/index.ts` — single schema entry point for Drizzle Kit and the server client
- `server/db/schema/*.ts` — domain schema modules (`roles`, `users`, `notifications`, `categories`, `products`, `batches`, `verifications`, `claims`, `invalidations`, `reviews`, `shop`, `loyalty`)
- `server/db/migrations/` — SQL migrations and Drizzle Kit metadata (including `0002_loyalty_program_points.sql`)
- `shared/permissions.ts` — centralized permission registry and derived `Permission` type
- `server/plugins/db.ts` — closes the database pool when Nitro shuts down
- `drizzle.config.ts` — Drizzle Kit configuration
- `scripts/commit.ts` — checked commit workflow
- `eslint.config.mjs` and `prettier.config.mjs` — code-quality configuration
- `.env.example` — safe environment examples

## Durable setup decisions

- Use pnpm scripts; the expected development port is `3000`.
- Locale codes are `en` and `ar`; language tags are `en-US` and `ar-SA`.
- English is both the default and fallback locale.
- Routing uses `prefix_except_default`: English is available at `/`, Arabic at `/ar`.
- Browser-language detection uses a cookie, redirects only on the root route, and falls back to English.
- Nuxt UI follows the active Nuxt i18n locale automatically.
- The locale switcher uses `setLocale()` because Nuxt UI also automatically localizes internal link targets.
- `useLocaleHead({ seo: false })` currently supplies language and direction only. Enable full locale SEO links only after configuring a real public site URL.
- Nuxt UI's external font integration is disabled for now.
- Lazy loading and loading states are implemented platform-wide: `app/app.vue` mounts `NuxtLoadingIndicator`; page data fetch calls use `useLazyFetch`/`useLazyAsyncData` so client navigation renders immediately (SSR still prefetches and invalid detail routes still resolve to the Nuxt error page); `AppPageSkeleton` and `AppFormSkeleton` provide localized, accessible skeleton fallbacks; non-critical heavy components (`MarkdownEditor`, `MediaPicker`, `MediaUploadForm`, `RolePermissionsEditor`, and admin forms) are auto-imported lazily via the Nuxt `Lazy` prefix with `<Suspense>` fallbacks.
- Self-service profiles are implemented at `/account/profile` for staff and customers. `GET/PUT /api/profile` view/update full name and (staff only) job title/profile picture; profile pictures use `users.avatar_media_id` (migration `0010_profile_avatars`) with media-library deletion protection, and staff can list/upload media through `/api/profile/media` even without media administration permissions. Staff can change email or phone and customers can change phone only; changing an identifier calls `POST /api/profile/identifier/request-otp` and applies only after `POST /api/profile/identifier/verify-otp` validates the new identifier, with OTP challenges bound to the requesting user, dev log codes as `[auth] OTP for <channel> <identifier>: <code>`, and per-IP/per-identifier rate limits. Customers cannot set or change email through profile or admin APIs (profile/verify email returns `403 AUTH_FORBIDDEN`; admin user update returns `400 USERS_CUSTOMER_EMAIL`). There are no persisted email/phone verified flags or timestamps (removed by migration `0012_hesitant_apocalypse`); identifiers are only registered or changed through OTP validation. The profile is linked from the sidebar Settings category (which also contains the language and theme switchers), the top-bar profile menu, the account overview, and the admin dashboard's Settings quick-access group.
- Loyalty shop behavior: active shop items are public with active-locale → English translation fallback and media-backed images (`shop_items.image_media_id`; legacy `image_url` fallback). Item CRUD requires shop item permissions; status is active/inactive/discontinued and stock `NULL` means unlimited. Redemption (`POST /api/shop/items/:id/redeem`, customer only) locks item/customer and atomically enforces active status, tracked stock, and available points, then decrements stock, deducts points, creates a completed order, issues inventory with a random redemption code, writes a `shop_purchase` debit ledger entry, and creates a `shop.order_created` notification. Customers mark available inventory redeemed once (`POST /api/account/inventory/:id/redeem`); ownership is enforced. Refund (`POST /api/admin/shop/orders/:id/refund`, `shop_orders_refund`) restores points, restocks tracked items +1, revokes order inventory, writes a `shop_refund` credit ledger entry, and notifies the customer; already refunded orders return `409 SHOP_ORDERS_ALREADY_REFUNDED`. Manual ledger adjustments (`POST /api/admin/shop/transactions/adjust`, `loyalty_transactions_adjust`) apply to customer accounts only and reject overdrafts; inventory updates (`PUT /api/admin/shop/inventory/:id`, `user_inventory_update`) manage status/code/expiry. Shop items with orders/inventory cannot be deleted (`409 SHOP_ITEMS_HAS_RECORDS`).
- The defined environment variables are `DATABASE_URL`, optional `NUXT_APP_SECRET` (minimum 32 characters when set), required `VERIFICATION_MASTER_SECRETS`, optional `PUBLIC_SITE_URL` (canonical public origin for printed QR codes, falling back to the request origin), and optional `ROOT_USER_EMAIL` (required by the root-user setup script). `NODE_ENV` selects the runtime mode; Nuxt DevTools is enabled only when it is `development`. `VERIFICATION_MASTER_SECRETS` is a JSON object mapping positive integer key versions to canonical base64 secrets of at least 32 bytes; it must include the current key version and keep old versions for verification/regeneration. Nuxt generates a development app secret automatically, but `.env` contains a local value so sessions survive restarts.
- `.env` holds the real local connection string for the `new_platform` database and is Git-ignored. The local server runs PostgreSQL 16.15, and `psql` is not installed, so check connectivity through Node or Drizzle Studio.
- Environment validation currently checks the PostgreSQL URL syntax/protocol; it does not test connectivity.
- The database pool is created lazily on the first `getDb()` call. Nothing connects during application startup.
- Drizzle connects through the `postgres` driver (`drizzle-orm/postgres-js`).
- The schema entry point is `server/db/schema/index.ts`. Drizzle Kit and the server client both load it, so every domain schema module must be exported from it.
- Migrations are generated into `server/db/migrations/` with `pnpm db:generate` and applied with `pnpm db:migrate`. `pnpm db:studio` opens Drizzle Studio. The folder is excluded from Prettier because Drizzle Kit writes minified JSON there.
- Keep the committed `server/db/migrations/meta/_journal.json`. `pnpm db:migrate` exits with code 1 and no explanation when the migrations folder is missing.
- Primary keys will be PostgreSQL-generated UUIDs, as recorded in `Architecture/Data Model.md`, because identifiers such as segment IDs appear in public URLs.
- The database connection is cached on `globalThis` so Nitro development reloads reuse one pool. `server/plugins/db.ts` closes it on the Nitro `close` hook.
- Architecture specifications are excluded from automatic Prettier formatting because they are maintained independently of application formatting.
- The database schema is fully defined in `server/db/schema/` and synchronized with `Architecture/Data Model.md`. The initial migration (`server/db/migrations/0000_busy_prism.sql`) creates 23 tables and 11 PostgreSQL enums. `0001_numerous_warstar.sql` makes `verifications.segment_id` nullable so attempts against nonexistent segments can still be recorded with `invalid_segment`. `0003_verification_independent_from_claims.sql` removes `already_claimed` from `verification_failure_reason` and converts existing rows with that reason into successful scans, because claiming no longer affects verification.
- The permission-class table is named `roles`; `users.role_id` assigns a role. `users.staff` distinguishes staff from customers, and `users.is_root` is the per-user root flag. No roles are seeded by migration; all role permission booleans default to `false`.
- Identifier rules enforced by checks: staff must have an email; customers must have a phone; the other identifier is optional; customers cannot have a `role_id`.
- `shared/permissions.ts` defines all permissions (including `verifications_read`, `shop_orders_refund`, `user_inventory_update`, and `announcements_read/create`). Role columns mirror the registry via a compile-time type guard in `server/db/schema/roles.ts`. `user_inventory_update` was added by migration `0011_shop_and_inventory` with existing roles starting without it.
- Translation tables exist for products, categories, reviews, and shop items. `batches.label` is a plain string; batch translations were deferred.
- `notifications` stores a text `type` and `jsonb` `data` (default `{}`); notification text is localized in the frontend. Types are registered in `shared/config/notifications.ts` with their icon and target route. Each user reads only their own notifications at `/notifications` (mark one/all as seen), the top-bar bell shows the unseen count, and a successful product claim writes a `claim.created` notification inside the claim transaction.
- `loyalty_transactions` has typed nullable `shop_order_id` and `claim_id` foreign keys with a check preventing both being set.
- Media storage uses `@aws-sdk/client-s3` against R2 with server-only env vars `R2_URL`, `R2_PORT`, `R2_BUCKET`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, and optional `R2_PUBLIC_URL`; local defaults point at the bundled path-style simulator (`scripts/r2-local.ts`, storage `.r2-simulator/`, `pnpm r2:start|stop|status`). Media rows store object key, filename, MIME, byte size, width/height, title, alt, and audit users; uploads validate JPEG/PNG/WebP/GIF/AVIF, size <= 10 MB, dimensions <= 12000px, and parse dimensions with `image-size`. Public URLs resolve from the configured base; media permissions (`media_read/create/update/delete`) were added by `0009_media_management` with existing roles starting disabled. Media picker requires `media_read`; product/review/shop-item image assignment requires the respective update permission plus an existing media id. Staff profile avatars are selected through the same picker; `MediaPicker` accepts a custom endpoint/self-service mode for `/api/profile/media`, and deleting media referenced by `users.avatar_media_id`, `products.image_media_id`, `reviews.cover_media_id`, or `shop_items.image_media_id` returns `409 MEDIA_IN_USE`.
- Reserve-code assignments (`code_assignments`) are implemented: reserve slots `quantity+1..quantity+reserveQuantity` are assigned explicitly; original code slots keep their default mapping to the same unit until an active reserve assignment replaces them. Replacement accepts the current security code (original or active replacement; the server resolves it to the physical unit; legacy unit-number input remains accepted by the API), revokes any prior active assignment, assigns the next unused reserve slot, and returns the deterministic six-character replacement code; the new code resolves to the same physical unit while the old code no longer authenticates. Batch replacement accepts a text/CSV upload with one security code per line (blank lines and `//`/`#` comments ignored; hyphens/spaces inside codes stripped and uppercased; max 500 lines), processes each line in a single transaction, reports per-line success/failure (including reserve exhaustion mid-batch), and supports downloading a template (`x-x-x-x-x-x` placeholder lines) and CSV results. Assignment history preserves revoked rows, and printer exports still include only original unit slots.
- Code resolution distinguishes malformed/unassigned/out-of-range codes (`invalid_security_code`) from previously active codes that were replaced or revoked (`revoked_security_code`) and deactivated segments (`invalidated_segment`). Admin APIs map these to `SEGMENTS_INVALID_SECURITY_CODE`, `SEGMENTS_REVOKED_SECURITY_CODE`, and `SEGMENTS_INACTIVE` (and `INVALIDATIONS_*` equivalents); batch rows use per-line invalid/revoked/no-reserve codes. Public verification keeps its documented failure-reason enum by returning `invalid_security_code` for invalid or revoked codes (default invalid message), `invalidated_segment` for deactivated segments, and `invalidated_unit` for invalidated units. `segments.errors` localization keys are flat (no nested `errors`), and invalid/malformed admin submissions show the default invalid-security-code message while replaced/revoked codes show the revoked message.
- Administrative verification, claims, and invalidations require `verifications_read`; segment pages require `batches_read`; replacing codes, invalidating units, and deactivating segments require `tokens_revoke` on the server. The production navigation and admin dashboard link to Verifications, Claims, and Invalidations under the relevant permissions. Unit invalidations accept the printed six-character security code and resolve it server-side (including active replacement codes) to the physical unit before recording; malformed/unresolvable codes return `400 INVALIDATIONS_INVALID_SECURITY_CODE`, duplicate units return `409 INVALIDATIONS_ALREADY_EXISTS`, and inactive segments return `409 SEGMENTS_INACTIVE`. Claims and verification resolver checks both use the active assignment state.
- Authentication uses `nuxt-auth-utils` sealed cookie sessions. Staff sign in by email; customers sign in by Saudi phone. There is no registration route.
- OTP challenges are held in memory with a 10-minute TTL and five-attempt limit. Outside development, each identifier (per purpose/channel) has a server-enforced 2-minute resend cooldown returning `429 AUTH_OTP_RESEND_COOLDOWN` with `Retry-After`; successful verification clears the cooldown. Development logs the code as `[auth] OTP for <channel> <identifier>: <code>`; the API never returns it.
- All public API rate limiters and the OTP resend cooldown are disabled when `NODE_ENV=development` (checked through the centralized `server/utils/env.ts` schema). Development OTP responses return `resendAfterSeconds: 0`; non-development environments enforce all limits.
- Public API rate limiting uses in-memory sliding windows in `server/utils/rate-limit.ts` configured by `shared/config/rate-limits.ts` and applied globally by `server/middleware/public-rate-limit.ts` to every `/api/` route except `/api/admin/*`, `/api/notifications/*`, and `/api/profile/*`. Requests are keyed by client IP (`x-forwarded-for` when present) with handler-specific keys for OTP identifiers/phones and failed verification segments. Blocked requests return `429 RATE_LIMITED` with `Retry-After`, `data.retryAfterSeconds`, and `X-RateLimit-*` headers. Rules: public reads 60/min/IP per route; auth/claim OTP requests 10/15min/IP; OTP verify 30/15min/IP (+10/15min per identifier/phone); profile identifier-change OTP request 10/15min/IP and verify 30/15min/IP (+10/15min per identifier); verification attempts 60/min/IP with failed attempts blocked after 10 failures/10min per IP+segment or 30 failures/10min per IP, and successful verification resets the segment failure bucket. Non-rate-limited verification attempts, including failures, are still recorded; rate-limited calls are rejected before verification. The `shared/config/rate-limits.ts` file is the single source for thresholds and the 120-second OTP resend cooldown.
- Non-development builds send OTPs by email through nodemailer using `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, and `SMTP_FROM`; `SMTP_USER` and `SMTP_PASSWORD` must be set together. Emails are localized from `auth.otpEmail` in `en.json`/`ar.json` with plain-text and HTML bodies.
- OTP emails go to the address used for staff email sign-in; phone logins and claims (no email address) go to `ROOT_USER_EMAIL`. A failed send returns `503 AUTH_OTP_DELIVERY_FAILED` and does not store the challenge.
- `pnpm mail:dns` generates a new 2048-bit DKIM key on every run, writes it to `DKIM_PRIVATE_KEY_PATH` (default `secrets/dkim/<selector>.private.pem`, mode `600`, git-ignored), and prints SPF/DKIM/DMARC TXT records from `MAIL_DOMAIN`, `MAIL_HOST`, `DKIM_SELECTOR`, `DMARC_RUA`, and `DMARC_POLICY`. Set `DKIM_PRIVATE_KEY_PATH` and `MAIL_DOMAIN` for app-side DKIM signing; otherwise the SMTP server can sign with the generated key.
- Successful OTP verification does not mark the email or phone as verified, matching the architecture requirement to keep verification state separate from login.
- Login supports only active accounts: email lookup requires `staff = true`, phone lookup requires `staff = false`.
- Protected routes preserve a safe internal redirect target. `/admin` requires a staff session; `/account` requires any authenticated user.
- The root user is created or refreshed with `pnpm db:create-root`, which requires `ROOT_USER_EMAIL`. It updates the existing root user's email when one exists, promotes a matching user, or creates a new root user. `pnpm build` runs it after the Nuxt build, and it is not seeded by a migration.
- The permission-aware navbar reads effective permissions from the session. Root users bypass ordinary checks. Roles and staff users are administered under `/admin/roles` and `/admin/users`.
- Signed-in users get a persistent top bar at every breakpoint and a desktop sidebar beneath it. The sidebar is part of the page flow (`sticky` under the 4rem top bar); below `xl` the same navigation opens as a start-side slideover. Signed-out visitors get the public header.
- The desktop sidebar can collapse to an icon rail; the choice is persisted in the `sidebar-collapsed` cookie. Collapsed groups open in popovers/tooltips whose side flips for RTL.
- The sidebar's Settings category is part of the scrollable navigation list itself (not a separate pinned footer) and contains the Profile link, theme switch, and language switcher for signed-in staff and customers (collapsed mode shows profile, theme, and language icon controls). The top bar holds the notifications bell and the user menu (notifications, profile, workspace/account, logout).
- Theme switching uses Nuxt UI's color-mode integration (`UColorModeButton`).
- Public product pages only show active products (`products.status = true`) that have an English translation. Translations resolve active locale, then English; each product carries the locale that actually resolved so the UI can mark fallback content.
- Product URLs use the localized slug. The product page accepts the active-locale slug or the English slug; an Arabic slug does not resolve under the English locale.
- Cards show a short description derived from `description` with `createExcerpt()` (160 characters, cut at a word boundary). There is no separate short-description column.
- The catalogue pages with keyset cursors on `(created_at, id)`, both truncated to milliseconds so rows sharing a millisecond are never skipped. Do not switch it to offset paging.
- The product page's reviews section shows up to three published reviews: reviews linked directly to the product (`review_products`) come first, newest first, followed by reviews linked to the product's review category (deduplicated), plus a "view more" link to that category page's `#reviews` section. Review cards show the review cover image (or placeholder) and the image links to the review detail page. The section's category is the category of the latest published review among the product's categories, and product/category badges link to public category pages. Direct links also surface related active products on the review detail page.
- The public home page (`app/pages/index.vue`) shows platform milestones, category shortcut buttons from `/api/categories` (linking to `/categories/[slug]`, with a fallback language icon), and explore cards for products, reviews, shop, and account.
- The admin dashboard (`app/pages/admin/index.vue`) shows status cards plus permission-aware quick-access groups in the order Catalogue, Content, Verification process, Loyalty, Administration, and Settings, mirroring the staff navigation; claims live under Loyalty, and catalogue category chips link to `/admin/categories/[id]` when `categories_read` is granted. It loads categories through `useAsyncData` + `useRequestFetch()` so SSR forwards the session cookie.
- Administrative announcements use `announcements` + `announcement_translations` (localized title, description, and optional CTA label; shared optional CTA URL; audience `customers|staff|all`; snapshotted `recipient_count`). Sending creates one `announcement` notification per active recipient in a transaction. `announcements_read`/`announcements_create` gate the admin pages and API; migration `0007_announcements` adds both role columns with a `false` default, so existing roles start without access.
- The inline product-content editor on the public product page is opened with a pen icon (`i-lucide-pen`) and is gated by `products_update`.
- The public review detail page shows a pen control for staff with `reviews_update` that links to the review's administrative edit page (`/admin/reviews/[id]/edit`); editing itself stays in the admin forms.
- Categories are single entities with localized `name`, `slug`, and optional `description` rows; English is required and Arabic falls back to English publicly with an indication. Admin category CRUD supports assigning/unassigning products and reviews; archived categories are hidden publicly, preserved with their existing links, and cannot be deleted while still linked (`409 CATEGORIES_IN_USE`). The public category page `/categories/[slug]` lists active products and published reviews (with an `#reviews` anchor) and hides archived categories/draft or archived reviews. Category permissions are `categories_read/create/update/archive/delete`.
- Reviews use review-level publication (`reviews.status` = `draft|published|archived`, plus `published_at`/`published_by`). Only `published` reviews are public; all translations of a published review are public and resolve active locale → English with a fallback indication. Publishing requires a complete English translation and requires `reviews_update`; updating a published review must retain English. Archiving requires `reviews_archive` and hides the review without deleting translations; deleting requires `reviews_delete`. Admin relation selection accepts only active categories/products with an English fallback translation, while existing relations remain on edit even if later archived.
- Signed-in staff navigation includes a localized "Public pages" group linking to the home, products, reviews, about, shop, and account pages, preserving the active locale.
- Product images use the shared media library via `products.image_media_id`; `ProductImage.vue` renders the resolved URL with a placeholder fallback. Review cover images use `reviews.cover_media_id` (legacy `cover_image_url` remains a fallback for external URLs), shop item images use `shop_items.image_media_id` (legacy `image_url` fallback), and staff profile pictures use `users.avatar_media_id`. The `/admin/media` page manages uploads and metadata; deleting media referenced by a product, review, shop item, or staff profile is blocked (`409 MEDIA_IN_USE`).
- Product and review long-form content is Markdown stored directly on translation rows (`product_translations.content` nullable; `review_translations.content` required). There is no filesystem content collection, `content/` directory, Nuxt Content, or Nuxt Studio.
- Markdown is normalized and rendered server-side by `markdown-it` with raw HTML disabled. The document's top-most heading renders as `h2` because the page owns the `h1`. Public and verify endpoints return `contentHtml`; admin endpoints return raw `content`.
- Product detailed content editing requires `products_update`. Staff see a pin icon on the public product page to open an inline Nuxt UI `UEditor`; saving calls `GET`/`PUT /api/admin/products/:id/content`, updates only that translation's `content`, and refreshes the page. Product metadata (name, slug, short description) is edited only on the admin product page.
- The admin product edit page edits all translation fields including detailed Markdown in per-locale `MarkdownEditor` instances and submits them through `PUT /api/admin/products/:id`. Empty or whitespace-only content is stored as `NULL`.
- `db:seed:demo-products` seeds demo Markdown for `DEMO-AUR-001` (EN+AR), `DEMO-SNA-003` (EN+AR), and `DEMO-BDR-003` (EN) while preserving content that was edited in the application when the demo catalogue is refreshed.
- The local database currently holds the demo catalogue (4 categories, 18 products, one without an Arabic translation). Remove it with `pnpm db:seed:demo-products -- --clean`.
- Batches: the batch number is entered by staff and must be unique (`409 BATCHES_NUMBER_TAKEN`). The batch list is a plain card grid capped at 100 batches until paging and filtering exist.
- Adding a product to a batch creates the item and its segments in one transaction. The quantity is split by `splitQuantityIntoSegments()` into segments of at most `verificationConfig.maxSegmentSize` (50,000). Each new segment is stamped with `currentKeyVersion` and `currentAlgorithmVersion`.
- Enabling the loyalty program requires `loyaltyPointsPerToken` to be greater than zero. This is enforced by client validation, `400 BATCHES_LOYALTY_POINTS_REQUIRED` in `addBatchItem()`, and the `items_loyalty_program_points_check` database constraint; disabled loyalty stores zero points.
- Only active batches accept new items, and only active products can be added. A staff member needs `batches_update` to add items, `batches_create` to create batches, and `batches_read` to view them.
- Segments cannot be deleted directly. Deactivating a segment sets `status = false`; this invalidates every unit in the segment and preserves its history. Segment deactivation requires `tokens_revoke`; viewing requires `batches_read`.
- An item can be deleted only when none of its segments has a claim, verification, or invalidation, and its batch is active. Deleting an item removes the item and all of its segments in one transaction. Deletion requires `batches_update`, locks the item's segments before the item, and rejects archived batches (`ITEMS_BATCH_ARCHIVED`) or history (`ITEMS_HAS_RECORDS`).
- Security codes use `@noble/ciphers` FF1 over the full six-character base-36 domain, mapping code slots `1..codeQuantity` directly to encrypted codes. Per-segment keys are derived with HKDF-SHA256 from the versioned master secret, binding key version, algorithm version, and segment ID. Algorithm version 1 is the only implemented configuration; unknown versions or missing key versions fail rather than silently verifying.
- `POST /api/verify/:segmentId` accepts `{ securityCode }` and returns `{ success, failureReason, claimed, scanCount, scanDates }` without exposing unit numbers or slots. Verification is independent from claiming: anyone can verify a unit any number of times, including after it has been claimed. Every attempt is recorded in `verifications`, including invalid/malformed codes, invalidated segments, invalidated units, and nonexistent segments (recorded with `segment_id = null`). Successful attempts for a resolved unit form its public scan history (count and dates). `GET /api/verify/:segmentId?locale=...` returns basic product info with active-locale → English fallback and `404 SEGMENTS_NOT_FOUND` for a missing segment. The response includes the resolved translation's server-rendered `contentHtml`, and the verify page renders the product's long-form Markdown below the verification and claim forms.
- Claiming uses two public endpoints: `POST /api/claims/request-otp` accepts `{ segmentId, securityCode, phone }`, checks code/unit eligibility and customer-account rules, normalizes the Saudi phone, and issues a six-digit claim OTP bound server-side to the segment and code. `POST /api/claims/verify-otp` accepts `{ phone, code }`, consumes the claim OTP, runs one transaction to recheck eligibility, find or create a provisional customer, insert the claim, record the loyalty transaction, and credit points, then loads the user and sets the session only after commit. A failed transaction rolls back a newly created customer and no session is established.
- Claim error codes are `CLAIMS_PHONE_INVALID`, `CLAIMS_SEGMENT_INVALID`, `CLAIMS_SEGMENT_INVALIDATED`, `CLAIMS_INVALID_SECURITY_CODE`, `CLAIMS_UNIT_INVALIDATED`, `CLAIMS_ALREADY_CLAIMED`, `CLAIMS_PHONE_UNAVAILABLE`, and `CLAIMS_LOYALTY_DISABLED`. Staff phone numbers are rejected, inactive existing customers get `403 AUTH_ACCOUNT_INACTIVE`, and OTP failures reuse the login OTP error codes. Claim OTP challenges are separate from login OTP challenges.
- Public verification info returns `loyaltyProgram`. When it is disabled, `/verify/:segmentId` still verifies successfully but does not show the claim section, and claim API requests are rejected with `409 CLAIMS_LOYALTY_DISABLED` both before OTP and again inside the claim transaction.
- A successful claim shows a localized toast with the awarded loyalty points (or a generic claim success if zero points) before navigating to `/account`.
- The verify page shows the unit's scan count and scan dates after successful verification, and escalates the result alert: success up to 10 scans, a warning above 10, and an error above 50 suggesting a possible fake product using a stolen code. When the unit is already claimed (or a claim attempt returns `CLAIMS_ALREADY_CLAIMED`), it hides the claim form while keeping verification available. A claim belongs to one customer; other visitors still verify successfully but cannot claim it again.
- `server/db/migrations/` currently holds `0000_busy_prism`, `0001_numerous_warstar`, `0002_loyalty_program_points`, `0003_verification_independent_from_claims`, `0004_product_content_path`, `0005_add_translation_content`, `0006_drop_content_path`, `0007_announcements`, `0008_code_assignments`, `0009_media_management`, `0010_profile_avatars`, `0011_shop_and_inventory`, and `0012_hesitant_apocalypse`.
- New customers created by claiming remain `registration_status = provisional` and `staff = false`. Loyalty points are snapshotted on the claim and written as a `product_verification_earning` credit ledger entry only when the item's loyalty program is enabled and points are greater than zero.
- The public `/verify/:segmentId` page renders basic product info, verifies the six-character code, shows localized failure reasons, and after success shows the unit's scan count and scan dates plus the claim form (phone then OTP) when the unit is unclaimed and loyalty is enabled, navigating to `/account` signed in after a claim. It supports English and Arabic RTL and was browser-smoke-tested in both locales.
- Item pages show a download control for all segments and a download control on each segment card. Both require `batches_generate_tokens`; the API returns server-generated data and the browser creates the ZIP with JSZip. Exports include one QR SVG per segment (the shared public `/verify/:segmentId` URL) and `security-codes.csv` for physical unit code slots `1..quantity` only; reserve slots are excluded. Each segment folder also has `manifest.json` with metadata but not the raw SVG/CSV payloads.
- Security-code exports reuse a per-segment generator (`createSecurityCodeGenerator()`) so HKDF key derivation and algorithm setup happen once per segment rather than once per code. The QR URL uses `PUBLIC_SITE_URL` when configured (preserving any base path) and otherwise the administrative API request origin.
- The item page download controls were browser-smoke-tested in English/Arabic with ZIP content checks on 2026-12-18; the verification endpoint and earlier item/segment flows were also smoke-tested with temporary rows removed afterward.

## Last verified state

The local database now holds five demo loyalty-shop items (Coffee Coupon 49 stock, Delivery Voucher 19, Gift Card 10, T-Shirt 15, Mystery Gift Box 4) and two demo customers: Demo Shopper Layla (`+966500000101`, 525 points) and Demo Shopper Omar (`+966500000202`, 750 points). It has four demo orders (three completed for Layla, one refunded for Omar), four inventory rows (one redeemed, two available, one revoked), and matching demo ledger adjustments/purchases/refund; all demo customer balances equal their ledger sums. Existing user data was preserved.

The loyalty shop was verified on 2026-12-22 with temporary stress-test rows removed afterward and the demo data above retained. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` passed.

- Concurrency stress checks (7 assertions) covered 16 concurrent customer credits, 16-way redemption race for stock 5 (exactly 5 wins, 11 out-of-stock), resulting stock/order/inventory/points invariants, 10-way same-order refund race (exactly 1 refund), 20 concurrent ledger adjustments on one customer, 800 mixed concurrent public/customer/admin shop API reads (all 200; ~1.6 s total, ~284 ms p95 in local dev), and stored-balance-vs-ledger consistency.
- Slow-connection browser checks (13 assertions) used a 500 ms RTT / ~400 kbps down / ~200 kbps up throttled production build with cache disabled: shop catalogue load, client navigation to detail, checkout/redemption, orders, inventory, Arabic RTL shop, admin overview/orders/transactions, offline/reconnect recovery, and no runtime/network errors.

- Shop API checks (15 assertions) covered auth/permission boundaries, item validation/media protection, localized public listing/detail and English fallback, item update/archive/delete/has-records guards, manual credit/debit adjustments (including overdraft, staff rejection, customer denial), staff/insufficient-points/stock redemption guards, order/inventory/ledger/notification creation, inventory ownership and single-redemption, admin inventory update, order refund with points/restock/inventory revocation/ledger consistency, and overview stats.
- Headless Chrome checks (20 assertions) covered admin dashboard/sidebar links, overview, item list/create form with translations/stock, stock page, transaction page/form, customer shop listing/detail/checkout, orders, inventory redemption, points history, Arabic public detail, admin order refund, admin inventory update, admin ledger display, Arabic admin overview, mobile responsiveness, and no runtime exceptions.

Self-service profiles were verified on 2026-12-22 with temporary staff/customer/media rows removed afterward and existing data preserved. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` passed.

- Profile API checks (14 assertions) covered authentication, staff/customer profile viewing and updates, staff-only job title/avatar/media endpoints, media upload and in-use deletion protection, identifier validation/uniqueness, OTP-gated staff email and phone changes, OTP-gated customer phone changes, old-login invalidation, session refresh, and cross-user OTP challenge binding.

Customer email restriction was verified on 2026-12-23 with temporary staff/customer rows removed afterward. `pnpm format:check`, `pnpm lint`, and `pnpm typecheck` passed.

- API checks confirmed customer email request/verification returns `403 AUTH_FORBIDDEN`, customer phone changes still require OTP, admin customer email changes return `400 USERS_CUSTOMER_EMAIL`, admin staff email updates still work, and legacy customer email rows are exposed as `null` by profile/session/admin APIs and cannot be used for login.
- Headless Chrome checks confirmed customer profile UI shows only the phone contact, staff profile UI retains email and phone, admin customer edit/detail hide email, admin staff edit retains email, and no runtime exceptions occur.

Removed per-user email/phone verification columns and updated admin grouping on 2026-12-23 with temporary test rows removed afterward. `pnpm format:check`, `pnpm lint`, and `pnpm typecheck` passed.

- Migration `0012_hesitant_apocalypse` drops `users.email_verified`, `users.email_verified_at`, `users.phone_verified`, and `users.phone_verified_at`; profile and admin APIs no longer return verification fields, and profile UI removes Verified/Not verified labels.
- Admin quick-access and staff navigation use the order Catalogue, Content, Verification process, Loyalty, Administration, Settings; Claims moved from Verification process to Loyalty and Administration sits directly above Settings.
- API/headless Chrome checks (10 assertions) confirmed removed columns/fields, OTP phone changes still work, English/Arabic category names and order, Claims placement, and no client exceptions.

Lazy loading and skeleton loading states were implemented and verified on 2026-12-26. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` passed.

- All route data fetches now use lazy fetching (list, detail, form, and dashboard pages), with `AppPageSkeleton`/`AppFormSkeleton` skeletons, localized screen-reader loading status, pending placeholders for filter/category/customer/role options, and the Nuxt loading indicator.
- Heavy components (`MarkdownEditor`, `MediaPicker`, `MediaUploadForm`, `RolePermissionsEditor`, `AdminAnnouncementForm`, `AdminCategoryForm`, `AdminReviewForm`, `AdminShopItemForm`) are lazily loaded behind `<Suspense>` skeleton fallbacks.
- SSR checks confirmed all 48 public/admin/account routes render real data (no skeleton leakage) and missing public detail routes return 404; headless Chrome checks (12 assertions) confirmed client-side navigation skeletons appear for delayed review/product detail fetches, skeletons are replaced by content, lazy components mount, and no runtime exceptions occur. Client-side navigation to a missing product also renders the Nuxt 404 page.
- Headless Chrome checks (8 assertions) covered staff and customer profile pages, staff media-picker avatar selection, customer phone change through the OTP modal, Arabic RTL rendering, mobile responsiveness, and no client exceptions.
- Navigation UI checks (8 assertions) confirmed the admin dashboard Settings profile card, sidebar Settings category with Profile/theme/language controls for staff and customers, profile links in the user menu and account dashboard, active sidebar state, Arabic RTL localization, theme switching, and no client exceptions.

Public API rate limiting and OTP resend cooldown were verified on 2026-12-21 with temporary batches/items/segments removed afterward. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` passed.

- API checks (28 assertions) covered the 2-minute `resendAfterSeconds`/`AUTH_OTP_RESEND_COOLDOWN` cooldown across IPs, cooldown clearing after successful OTP verification, login/claim OTP request/verification per-IP limits, per-identifier/phone verification limits, rate-limit headers and `Retry-After`, all public read endpoint rule coverage, 60/min public product throttling, verification failed-attempt lockout per IP+segment after 10 failures, blocked valid codes during lockout, failure recording in history, and reset after a successful verification.
- Headless Chrome checks (4 assertions) confirmed the login page shows the disabled resend button and two-minute countdown, the public products page stays usable, and no client exceptions occur.
- Environment-based rate-limit toggling was verified on 2026-12-21: with `NODE_ENV=development`, public reads and OTP verification exceeded their production limits without throttling, and repeated login OTP requests returned `resendAfterSeconds: 0` without rate-limit headers; with `NODE_ENV=production`, the production build enforced the 60/min public read limit and 30/15min login OTP verification limit (both returning `429 RATE_LIMITED`).
- Checkpoint commit `3b1e82e` was created before this work.

Code validation error distinctions were verified on 2026-12-21 against a temporary batch/item/segment removed afterward. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` passed.

- API checks (25 assertions) covered invalid vs revoked vs inactive-segment replacement/invalidation errors, batch per-line invalid/revoked error codes, duplicate invalidation, public verification failure reasons (revoked codes map to default `invalid_security_code`, inactive segment to `invalidated_segment`, invalidated unit to `invalidated_unit`), and claims' revoked-code error.
- Headless Chrome checks (19 assertions) covered default invalid messages for malformed/unknown codes, revoked-code messages after single/batch replacement and invalidation, duplicate-unit invalidation message, revoked-segment replacement message after server-side deactivation, absence of raw error codes/translation keys, inactive-segment invalidation page notice, and flat Arabic error keys.

Replacement by security code and batch replacement were verified on 2026-12-21 against temporary batches/items/segments removed afterward. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` passed.

- API checks (28 assertions) covered single replacement by original/current replacement code, legacy unit-number compatibility, replaced/malformed/missing-code errors, batch parsing (comments, blank lines, hyphenated/lowercase codes, duplicate/invalid/replaced/placeholder lines), per-line unit/slot/replacement results and errors, reserve exhaustion mid-batch, empty/oversized files, permissions, and inactive segments.
- Headless Chrome checks (15 assertions) covered the single security-code form validation/uppercasing/result, template download (`//` comments + two `x-x-x-x-x-x` lines), batch file upload with mixed results, result rows and localized errors, batch results CSV download, persisted assignments, limited-staff permission notice, Arabic RTL labels, and no client exceptions.

Unit invalidation by security code was verified on 2026-12-21 against a temporary batch/item/segment removed afterward. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` passed.

- API checks confirmed the server resolves original and replacement security codes to the correct physical unit, records the unit-number invalidation, rejects malformed/unresolvable/replaced codes with `400 INVALIDATIONS_INVALID_SECURITY_CODE`, rejects duplicate units, and still accepts legacy unit-number requests.
- Headless Chrome checks confirmed the segment invalidations form accepts the six-character code (uppercasing input), shows client validation for malformed input, and creates the invalidation record after server resolution.

Media management was verified on 2026-12-21 with the local R2 simulator, using temporary media/product/review changes reverted afterward. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` passed.

- Migration `0009_media_management` added the `media` table, `products.image_media_id`, `reviews.cover_media_id`, and `media_read/create/update/delete` role columns (existing roles disabled).
- Local R2 script checks covered `pnpm r2:start`, health endpoint, `pnpm r2:status`, and `pnpm r2:stop`.
- API checks (38 assertions) covered `401`/`403` media permissions, upload validation (missing/unsupported/invalid image), valid PNG upload served by the simulator, metadata list/search/edit/clear, media_id validation on products/reviews, public product/review image URLs and alt text, `409 MEDIA_IN_USE` for referenced media, unreferenced deletion, and verified R2 object removal.
- Headless Chrome checks (22 assertions) covered `/admin/media` upload/edit/metadata/delete-blocked/search, media picker in product edit and review create/edit, public product/review image rendering and alt, Arabic RTL media library, mobile no-overflow, media-permission redirect/nav hiding, and no client exceptions.

Verification finalization (admin listings, unit invalidations, segment management, and reserve-code replacement) was verified on 2026-12-21 with all temporary batches/items/segments/claims/users removed afterward. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` passed.

- Migration `0008_code_assignments` added the `code_assignment_status` enum and `code_assignments` table with unique slot, unique active per-unit, and revoked-state checks.
- API checks (68 assertions) covered permissions, printer export codes, original code verification, replacement assignment/revocation/exhaustion, old-code rejection, replacement-code claims through OTP, claims listing/search/detail, unit invalidation/rejection paths, invalidations filters/detail, verifications filters/date ranges/RTL names, invalid query handling, and segment deactivation guardrails.
- Headless Chrome checks (31 assertions) covered global verifications/claims/invalidations pages, segment overview/codes/verifications/claims/invalidations pages, replacement code generation and persistence, invalidation creation/list/detail, claim detail, segment deactivation modal, permission notices for limited staff, production navigation, Arabic RTL pages, mobile no-overflow, and no client exceptions.

Administrative announcements were verified on 2026-12-21 with all temporary announcements, notifications, and test customers removed afterward. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` passed.

- Migration `0007_announcements` added the `announcement_audience` enum, `announcements`, and `announcement_translations` tables plus the `announcements_read`/`announcements_create` role columns; all existing roles have both disabled.
- API checks (23 assertions) covered `401`/`403` enforcement, translation/audience/CTA validation, staff/customer/everyone recipient counts, per-recipient notification rows, admin listing, English/Arabic content resolution with English fallback, customer inbox access, and mark-seen.
- Headless Chrome checks (22 assertions) covered the permission redirect, admin list, empty-form validation, English/Arabic form entry, send toast and list entry, recipient inbox title/body/CTA, Arabic translation and English fallback notice, Arabic RTL admin page, dashboard/navigation entry, mobile no-overflow, and no client exceptions.

In-app notifications were verified on 2026-12-21 with all temporary notification rows removed afterward. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` passed.

- API checks (20 assertions) covered `401` for anonymous access, owner-only listing and unseen counts, structured `data` and ISO dates, 404 for another user's notification and for missing IDs, 400 for invalid IDs, idempotent mark-one, mark-all counts, and the 50-item list cap.
- Headless Chrome checks (18 assertions) covered the top-bar unseen badge, English/Arabic inbox rendering with interpolated claim text, zero-point and unknown-type fallbacks, New/Seen labels, claim links, mark-one/mark-all updates, empty state for a user without notifications, mobile no-overflow, and no client exceptions.
- The claim transaction writes the `claim.created` notification atomically with the claim and loyalty ledger entry.

The refreshed home page and admin dashboard were verified on 2026-12-21 in headless Chrome (19 assertions): the English/Arabic home renders six milestone cards (five live, one upcoming), category shortcuts and explore links with RTL Arabic slugs; the root admin dashboard shows all five quick-access groups and eight area links plus four category chips; a limited staff role sees only its permitted groups/entries and no category chips; both pages have no horizontal overflow on mobile; and no client exceptions occurred. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` passed.

The category administration and public category experience was verified on 2026-12-21 with all temporary categories/reviews removed afterward. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` passed.

- API checks (39 assertions) covered category permission enforcement, translation validation and slug conflicts, option lists, product/review association validation and replacement, public English/Arabic category pages with active products and published-only reviews, category fallback to English, archived-category hiding, and delete-in-use/clear/delete behavior plus invalid/missing IDs.
- Product review ordering checks (8 assertions) confirmed directly linked product reviews come first (newest first), category-linked reviews fill the remaining slots without duplicates, review cards include cover image URLs, archiving a direct review frees a slot for the category review, products without direct links still show category reviews, and the merged list resolves under Arabic fallback.
- Headless Chrome checks (37 assertions) covered the product page showing only the latest three reviews newest-first with a clickable review cover image, a `/categories/electronics#reviews` link and linked category badges, public English LTR and Arabic RTL category pages, review fallback badges and category fallback notices, mobile no-overflow, anonymous hiding of the review edit link, admin category list/create validation/edit/archive/delete flows, the review pen linking to and opening the admin edit form, Arabic RTL review page with a localized edit link, Arabic RTL admin page, and no client exceptions.
- The content-editor browser suite (23 assertions) confirmed the inline editor control now renders a pen icon (`i-lucide:pen`), alongside its existing English/Arabic editing, saving, RTL, mobile, and admin editor checks.
- Locale key structures in `localization/en.json` and `localization/ar.json` were verified identical (737 keys each), and all Drizzle migrations remain applied locally.

The editorial reviews feature was verified on 2026-12-21 with all temporary reviews removed afterward. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` passed.

- API checks covered permissions (`401` unauthenticated, `403` for staff lacking review permissions, root bypass, permission-gated options), admin CRUD and validation (invalid cover URL, blank content, duplicate locale, archived/unknown category or product relations, slug conflicts), draft/archived public invisibility, publish/archive/republish/delete lifecycle, search escaping and category filters, Markdown rendering with raw HTML disabled, English fallback and active-locale slug precedence, published-review English-retention enforcement, and invalid/missing review IDs.
- Headless Chrome checks (68 assertions) covered public English/Arabic browsing, search debounce and no-results state, category filtering via keyboard selection and query parameter, English/Arabic detail rendering and fallback notices/badges, related-product links, mobile no-overflow in both locales, admin "Public pages" navigation links in LTR/RTL, admin list/search/status display, create/edit with the rich Markdown editors and multi-selects, publish/archive/republish/delete flows, permission-gated controls, desktop no-overflow, and no uncaught browser exceptions.
- Locale key structures in `localization/en.json` and `localization/ar.json` were verified identical (648 keys each), and all seven Drizzle migrations are applied locally.

After the database-backed product content rework on 2026-12-20, `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` passed. Changes:

- Removed `@nuxt/content`, `nuxt-studio`, the Studio middleware/utilities, preview routes, environment variables, and the `content/` directory.
- Added `product_translations.content` (nullable) and `review_translations.content` (required) via migrations `0005_add_translation_content` and `0006_drop_content_path`, then applied them and re-seeded the demo catalogue (4 categories, 18 products; 5 translations carry Markdown).
- Added `markdown-it` server rendering with raw HTML disabled and heading normalization; public/verify endpoints return `contentHtml`, admin endpoints return raw `content`.
- Added `MarkdownEditor` based on Nuxt UI `UEditor` with localized toolbar labels and direction support, used on the admin product edit page and in the inline public product page editor.
- Added `GET`/`PUT /api/admin/products/:id/content` for inline editing, requiring `products_update` and updating only that translation's content.

API and browser verification on 2026-12-20:

- API checks: anonymous requests returned `401 AUTH_REQUIRED`; staff without `products_update` returned `403 AUTH_FORBIDDEN`; root could read and save; saving changed only Markdown content without altering metadata; raw HTML was escaped; whitespace-only content stored as `NULL`; invalid locale returned `400`; missing translation returned `404 PRODUCTS_TRANSLATION_NOT_FOUND`; verify info returned `contentHtml`.
- Headless Chrome checks (22 assertions): anonymous and read-only staff saw no inline edit pin; authorized staff saw the localized pin and opened the editor with existing Markdown; toolbar labels localized in English and Arabic; typing/saving re-rendered public content and persisted Markdown; no mobile horizontal overflow; Arabic RTL product page worked; admin English/Arabic editors loaded and saved; verify page rendered product content; no uncaught browser exceptions; original content restored after the test.

After the OTP email service changes on 2026-12-19, a production build on port 3002 with a local fake SMTP server and a generated DKIM key passed 20 checks: staff and customer OTP requests succeed; both email and phone OTPs are routed to `it.nrsen@gmail.com`; `SMTP_FROM` is used as envelope/header sender; messages are DKIM-signed with the configured domain/selector; English and Arabic (RTL) localized subjects/bodies render; emailed codes are not in API responses and verify successfully; and the mail DNS script's SPF/DKIM/DMARC output and public key match the generated private key. A stopped SMTP server produced `503 AUTH_OTP_DELIVERY_FAILED`, and a dev server logged the OTP without sending email. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` also passed.

After the Studio production authentication changes on 2026-12-19, a production build was run on port 3002 and 11 auth checks passed: unauthenticated entry redirects to login; root receives a Studio session and is redirected into the app; the Studio session endpoint returns the root identity; internal redirects are honored and external ones rejected; customers and staff without content write permission are forbidden; `products_update` and `reviews_update` each grant access; and the Studio session is cleared when the app session disappears. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` also passed.

After the product content changes on 2026-12-19, all of these commands passed:

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm build
```

Product content was smoke-tested on 2026-12-19 with a temporary product and Markdown document removed afterward:

- Migration `0004_product_content_path` was generated, renamed, and applied to add `product_translations.content_path`.
- Admin content API checks covered the product list, customer permission rejection, translation detail, content-path convention enforcement, rejection of a missing Markdown document, saving translations with a linked document, public `contentPath` exposure, rendered Markdown on the public product page, and duplicate locale-slug rejection (`409 PRODUCTS_SLUG_TAKEN`). The unique-violation helper now walks Drizzle's wrapped error causes.
- Browser checks covered the prefilled per-locale editor, the development Studio hint, live Markdown preview after enabling content, the save toast, persisted English/Arabic translation rows, public Markdown rendering, Arabic RTL and localization, mobile no-overflow, and no client exceptions or console errors.
- English and Arabic demo product pages rendered their seeded Markdown, and the admin product search was verified to filter the card list.
- Nuxt Studio content paths (`/products/<product-id>/<locale>`) and one-segment product-ID URLs were verified to redirect to the canonical localized product slug, for both English and Arabic.
- Six verify-content checks confirmed the public verification info returns the resolved content path, the verify page renders the product Markdown as HTML below the verification form, and the Arabic page renders the Arabic content in RTL.
- QR export URL generation was verified to fall back to the request origin when `PUBLIC_SITE_URL` is unset, to use the configured origin including a base path when set, and to reject invalid or non-http(s) values through environment validation.

After the verification/claim independence changes on 2026-12-18, all of these commands passed:

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm build
```

The verification changes were smoke-tested on 2026-12-18 with temporary test batches/items/segments/claims/users removed afterward:

- Migration `0003_verification_independent_from_claims` was generated, edited to convert existing `already_claimed` rows into successful scans, and applied.
- API/DB checks (10 assertions) covered growing scan count/dates over repeated verifications, failed attempts excluded from scan history, a real phone-OTP claim, successful verification of the claimed unit with `claimed: true`, duplicate-claim rejection (`CLAIMS_ALREADY_CLAIMED`), and independent history for another unit.
- Browser checks (18 assertions) covered the claimed-unit notice with hidden claim form, displayed scan count matching the listed dates, English and Arabic RTL rendering, the unclaimed unit still offering the claim form, mobile no-overflow, and no client exceptions or console errors.

After the loyalty validation, disabled-loyalty claim handling, and claim-toast changes on 2026-12-18, all of these commands passed:

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm build
```

The loyalty changes were smoke-tested on 2026-12-18 with temporary test batches/items/segments/users/claims removed afterward:

- Migration `0002_loyalty_program_points` was generated and applied, adding `items_loyalty_program_points_check`.
- API/DB checks (13 assertions) covered the database constraint, item creation rejection for zero/negative points and success for positive points, forced-zero storage when loyalty is disabled, `loyaltyProgram` in public verification info, claim rejection for disabled loyalty, and transaction-level rejection when loyalty is disabled after OTP request with no user/claim left behind.
- Browser checks verified disabled-loyalty pages hide the claim section while keeping verification and "verify another", English and Arabic claim flows show the awarded-points toast and reach `/account`, Arabic RTL/mobile layout remains sound, and the English/Arabic item forms reject 0 points client-side while accepting valid points.

After the code-export changes on 2026-12-18, all of these commands passed:

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm build
```

The code-export feature was smoke-tested on 2026-12-18 with a temporary batch/item with active and inactive segments, then all temporary rows/roles/users were removed:

- 13 API checks covered authentication and permission enforcement (`batches_generate_tokens` on both endpoints, limited staff allowed to read the item but denied exports), item-level and segment-level response contracts, QR URL/SVG output, CSV header/unit rows/deterministic code match, reserve-slot exclusion, and 404 responses for missing items/segments.
- Browser checks in headless Chrome downloaded both archives and verified ZIP filenames, nested segment files, `manifest.json` metadata, CSV line counts, SVG content, English/Arabic controls, RTL, and mobile no-overflow behavior.
- A benchmark confirmed the reusable security-code generator produces 50k codes in about 1.2 seconds locally.

The claiming-flow changes on 2026-12-18 also passed the same four commands:

The claiming flow was smoke-tested on 2026-12-18 with temporary batches/items/segments/users/claims, then all temporary rows and triggers were removed:

- API checks (41 assertions) covered product info in English/Arabic and missing segments, valid/malformed/reserve/missing-segment verification outcomes, invalid phone/code claim rejections, new-customer account creation + claim + 25-point ledger/balance and session sign-in, existing-customer reuse, staff and suspended-phone rejection, unit/segment invalidation rejection, unique claimed-unit rejection, and a forced claim-insert failure proving the newly created customer rolled back with no session. Claim retry after rollback succeeded.
- Browser checks with a temporary dev server on port 3001 and headless Chrome covered the English verify → failure → success → invalid phone → phone OTP → wrong OTP → successful claim/sign-in to `/account` flow, Arabic RTL rendering and localized failure, mobile-width no-overflow in both locales, and no uncaught client exceptions. The temporary 3001 server and headless Chrome were stopped; the existing server on port 3000 was left running.

The database schema was applied to the local `new_platform` database on the same day:

- `pnpm db:migrate` applied `server/db/migrations/0000_busy_prism.sql` and `server/db/migrations/0001_numerous_warstar.sql` (journal count: 2).
- The `public` schema contains 23 tables and 11 PostgreSQL enums, with all expected unique indexes and check constraints; `verifications.segment_id` is nullable for invalid-segment attempt history.
- In a rolled-back transaction, defaults were verified for roles (level 0, all permissions false), staff, and customers. Constraint checks were verified for user identifier/role rules, duplicate email/phone, duplicate claim and invalidation keys, verification failure-reason consistency, shop price, and loyalty transaction reference/points rules. No test rows remained.
- The verification endpoint was tested through the running dev server on port 3000 for success, invalid/malformed codes, reserve slots, invalid segments, invalidated units, claimed units, invalidated segments, and recorded attempt history; all temporary test rows were deleted.

The previous day's foundation verification passed the same check commands and confirmed English/RTL rendering on `/` and `/ar`. The dev server and Drizzle Studio were stopped; restart them with `pnpm dev` and `pnpm db:studio`.

Authentication was smoke-tested on 2026-12-18:

- `/login` and `/ar/login` returned 200 after escaping the `@` character in localized placeholders.
- Protected `/admin` and `/account` routes redirected unauthenticated requests to `/login?redirect=...`; `/admin` also rejected a customer session.
- The root user `root@example.com` requested and verified an OTP, received a session, loaded `/admin` and `/ar/admin`, and logged out through the session endpoint.
- A temporary customer with phone `+966500000009` signed in by phone, loaded `/account`, was rejected from `/admin`, and was deleted afterward.
- Unknown email and phone identifiers returned `AUTH_ACCOUNT_NOT_FOUND`; customer email login was rejected.
- OTP codes were confirmed to appear only in development server logs.

## Next milestone: remaining administrative tools

The verification engine, customer claim flow, printer exports, administrative verification/claim/invalidation listings, segment management pages, unit invalidations, segment deactivation, and reserve-code replacement assignments are in place.

Next, continue from `Architecture/Structure.md`: add the global segments listing page, administrative product creation/detail/archive pages, batch/item editing, public product search/category filtering, customer claims page, user notifications/claims/transactions/inventory admin subpages, and remaining reporting.

## Later implementation order

Follow the phases in `Architecture/Features.md` rather than building large portions of the application at once:

1. Infrastructure — complete
2. Authentication and authorization — complete (authentication, roles, and staff-user administration)
3. Product and production management — public pages complete; admin pages next
4. Verification engine — verification, claims, invalidations, replacements, and admin listings complete
5. Claims and loyalty — claiming, points, profiles, inventory, and customer ledger complete
6. Public content
7. Loyalty shop — complete (items, stock, orders, refunds, inventory, ledger)
8. Administration and reporting — remaining admin tools/reporting pending

## Maintaining this memory

Update this file after meaningful milestones, verified environment changes, architectural decisions, or changes to the next task. Keep it concise and current. Put durable implementation rules in `AGENTS.md` and authoritative business/technical specifications in `Architecture/`; do not turn this file into an activity log.
