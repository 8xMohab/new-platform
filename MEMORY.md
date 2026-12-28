# Project Memory

Last updated: 2026-12-28

This is a concise project-state snapshot for future LLMs and coding agents. It is not a replacement for the authoritative guide.

## Read the guide first

Read `AGENTS.md` for working rules, then read **`FEATURE_MAP.md`** before implementing or changing any feature. `FEATURE_MAP.md` is the single source of truth for the feature map, business logic, data rules, permissions, routes, UI feature standard, and current implemented state.

The legacy `Architecture/` directory has been removed. Any old architecture note or plan that is not implemented in the current application is forgotten and is **not** product scope. Do not resurrect unimplemented planned features from it. The current application state is the baseline. Do not infer complete business requirements from this memory file.

## Current state

The implemented baseline includes the Nuxt foundation and localization, PostgreSQL/Drizzle schema through migration `0016_site_control`, OTP authentication and RBAC administration, self-service profiles (phone-only customers, OTP-validated contact changes, staff avatars), a complete customer-facing public website (landing home, catalogue, categories, reviews, about, contact coming soon, shared sitemap footer), product/category/review/announcement/media administration, site control states and service notice ribbon, production batches/items/segments, verification/printer exports/claims/loyalty points, invalidation and reserve-code replacement workflows, administrative verification/claim/invalidation pages, notifications, the loyalty shop/orders/refunds/inventory/transactions/stock, public API rate limiting, site-wide lazy loading/skeletons, and the shared motion/interaction layer. New UI work must follow the UI Feature Standard in `FEATURE_MAP.md`.

The repository began as the minimal Nuxt starter. The foundation was added without recreating the application.

| Area                              | State                                                                            | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| --------------------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nuxt and TypeScript               | Initialized                                                                      | Nuxt 4 application with Vue and TypeScript                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Nuxt UI and styling               | Initialized                                                                      | Nuxt UI, Tailwind CSS, semantic colors, and a basic app shell                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Icons                             | Initialized                                                                      | Lucide is bundled locally through `@iconify-json/lucide`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Localization                      | Initialized                                                                      | English and Arabic messages, localized routes, language switching, and date/number formats                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| RTL/LTR                           | Initialized and smoke-tested                                                     | English is LTR; Arabic is RTL                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Environment validation            | Initialized                                                                      | Zod schema validated during Nitro startup                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Linting and formatting            | Initialized                                                                      | Nuxt ESLint, Prettier integration, and Nuxt UI Tailwind rules                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Typechecking and build            | Initialized and passing                                                          | Package scripts are available                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Custom commit script              | Initialized                                                                      | Runs lint, typecheck, and build before Git commit                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| PostgreSQL/Drizzle                | Initialized and migrated                                                         | Full schema from `FEATURE_MAP.md`; migrations through `0012_hesitant_apocalypse` applied to local DB                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Permission registry               | Initialized                                                                      | `shared/permissions.ts` is the single source of truth for permission keys                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Authentication/authorization      | Initialized and smoke-tested                                                     | OTP login, sealed sessions, root user, route guards, permission-aware navigation, role and staff-user administration                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Public website                    | Complete and verified                                                            | Customer-facing home (hero, trust highlights, categories, featured products, latest reviews, explore), catalogue with infinite scroll, product detail, categories, reviews list/detail, static about, contact coming soon, shared sitemap footer, English fallback, large-screen sidebars, both locales/RTL, lazy skeletons/error/empty states                                                                                                                                                                                                                                                                                                                         |
| Admin verifications view          | Complete and verified                                                            | Responsive table (desktop) and cards (smaller screens) with localized date and time; reusable `AdminResourceTable`, `AdminResourcePagination` (`1-50/200` summary with range popover and arrows), and `AdminResourceExport` (filtered/all XLSX); API returns paginated result and export uses real XLSX writer                                                                                                                                                                                                                                                                                                                                                         |
| Site control and service notices  | Complete and verified                                                            | Admin `/admin/site-control` sets public state live/coming_soon/maintenance and an independent localized service notice ribbon; coming soon redirects public pages except `/verify/[segmentId]`, maintenance redirects all public routes including verification with HTTP 503 and gates public APIs; applies to anonymous visitors and signed-in customers while active staff sessions bypass page/API gating; `/login`, `/admin`, auth/session/icon internal APIs remain available; `SiteRibbon` renders at top of body; Site control sidebar/dashboard category groups Site control and Announcements; `site_control_read/update` permissions with migration backfill |
| Product and production features   | Implemented baseline                                                             | Public product pages, batches, items, segments, item deletion, segment deactivation, verification/printer exports, invalidation/replacement tools, and product translation/content/image editing are implemented. Only the features documented in `FEATURE_MAP.md` are in scope.                                                                                                                                                                                                                                                                                                                                                                                       |
| Verification and loyalty features | Verification, claims, loyalty, shop, inventory, and ledger done                  | AES-FF1/HKDF verification, public verify page, phone-OTP claiming, transactional points, QR/security-code ZIP exports, unit invalidations, segment deactivation, reserve-code replacements, admin verification/claim/invalidation/segment pages, loyalty shop items/orders/refunds/inventory/stock/ledger, customer shop/orders/inventory/transactions, and self-service profiles complete                                                                                                                                                                                                                                                                             |
| Editorial content                 | Database-backed product content, reviews, categories, and announcements complete | Markdown stored on translation rows in PostgreSQL, rendered server-side with `markdown-it`, Nuxt UI rich editor for admin and inline product-page editing; review listing, search, category filtering, detail, related products, publication lifecycle, fallback indication, admin category CRUD/translations/associations/archive/delete, public category pages with products and reviews sections, in-app notifications, and admin announcements complete                                                                                                                                                                                                            |
| Cloudflare R2                     | Media library implemented with local simulator                                   | S3-compatible R2 integration, local `pnpm r2:start/stop/status` simulator, `/admin/media` library (upload, size/dimension validation, title/alt, search, edit, delete protection), media picker in product/review forms, public product/review images                                                                                                                                                                                                                                                                                                                                                                                                                  |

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
- `app/app.config.ts` — monochrome Nuxt UI color aliases (primary/neutral = neutral)
- `app/assets/css/main.css` — global monochrome design tokens, zero-radius reset, hard border/shadow surfaces, and motion layer
- `app/assets/css/main.css` — Tailwind and Nuxt UI entry point
- `app/layouts/default.vue` — application shell: persistent top bar plus sidebar workspace when signed in, public header otherwise
- `app/layouts/auth.vue` — minimal login layout
- `app/components/AppHeader.vue` — public top navigation with theme/locale controls and mobile menu
- `app/components/AppFooter.vue` — shared localized sitemap footer for public, customer, and staff shells (Explore/Company plus Customer account or Staff column)
- `app/components/AppTopBar.vue` — signed-in top bar: menu/toggle, brand, notifications bell, user menu
- `app/components/AppSidebarNav.vue` — signed-in navigation with a Settings section (theme and language)
- `app/components/AppBrand.vue`, `app/components/AppUserMenu.vue` — shared brand link and user dropdown (notifications, workspace, logout)
- `app/composables/useAuthDisplay.ts`, `app/composables/useLogout.ts`, `app/composables/useSidebarCollapsed.ts` — shared display, logout, and persisted sidebar state
- `app/components/PagePlaceholder.vue` — shared placeholder for routes not implemented yet with optional eyebrow badge and breadcrumbs
- `app/composables/usePermissions.ts` — root-aware frontend permission checks
- `app/composables/useAppNavigation.ts` — public, customer, and permission-filtered staff navigation
- `app/middleware/auth.ts`, `app/middleware/staff.ts`, `app/middleware/guest.ts` — protected-route and login guards
- `app/middleware/auth-refresh.global.ts`, `app/middleware/permission.global.ts`, `app/types/page-meta.d.ts` — session refresh from `/api/auth/me` and permission-aware page guards (`requiredPermission`)
- `app/pages/login.vue` — OTP request/verify flow with redirect handling
- `app/pages/admin.vue`, `app/pages/account.vue`, `app/pages/notifications.vue` — protected route parents/pages
- `server/api/auth/request-otp.post.ts`, `server/api/auth/verify-otp.post.ts`, `server/api/auth/me.get.ts` — authentication API
- `server/services/auth.ts`, `server/services/auth-otp.ts` — user/session serialization and in-memory OTP challenges (login, claim, and profile identifier-change challenges)
- `server/services/profile.ts`, `server/api/profile/`, `shared/types/profile.ts`, `shared/validation/profile.ts`, `app/pages/account/profile.vue` — self-service profile viewing/updating, OTP-gated email/phone changes, and staff-only media profile pictures
- `server/services/shop.ts`, `server/services/admin-shop.ts`, `server/services/admin-shop-items.ts`, `server/api/shop/`, `server/api/account/{inventory,transactions}/`, `server/api/admin/shop/`, `shared/types/shop.ts`, `shared/validation/shop.ts` — loyalty shop item CRUD/translations/stock/expiry, atomic purchase/redemption/refund flows, lazy inventory expiry, hidden-until-redeemed secrets, customer inventory and orders, admin inventory/ledger/manual adjustments, and permission checks
- `app/components/ShopItemImage.vue`, `app/components/AdminShopItemForm.vue`, `app/pages/shop/`, `app/pages/account/{inventory,transactions}.vue`, `app/pages/admin/shop/` — localized customer/admin loyalty shop interfaces
- `server/services/email.ts`, `server/utils/request-locale.ts`, `shared/config/email.ts` — localized OTP emails, SMTP transport, optional DKIM signing, and request locale detection
- `scripts/generate-mail-dns.ts` — generates a fresh DKIM key and prints SPF/DKIM/DMARC TXT records (`pnpm mail:dns`)
- `server/utils/auth.ts` — `requireAuth()` and `requirePermission()`
- `shared/utils/auth.ts`, `shared/validation/auth.ts`, `shared/types/auth.ts` — shared identifier normalization, schemas, and session types
- `shared/types/auth-session.d.ts` — augments `nuxt-auth-utils` session user
- `scripts/create-root-user.ts` — creates or refreshes the local root test account
- `scripts/seed-demo-products.ts` — idempotent local demo catalogue (`pnpm db:seed:demo-products`, `-- --clean` to remove)
- `app/components/LocaleSwitcher.vue` — locale switching through `setLocale()`
- `app/pages/index.vue` — customer-facing localized landing page with featured products, latest reviews, categories, and highlights
- `app/pages/about.vue` — static localized informational page
- `app/pages/contact.vue` — localized coming-soon contact page
- `app/pages/products/index.vue`, `app/pages/products/[slug].vue` — public catalogue and product page with large-screen sidebars and category loading states
- `app/components/ProductCard.vue`, `app/components/ProductImage.vue` — vertical product card and image with placeholder fallback for R2-backed media URLs
- `app/composables/usePublicProducts.ts`, `app/composables/useInfiniteScroll.ts` — first page through `useFetch`, later pages appended on scroll
- `server/services/products.ts` — public product queries with the English fallback
- `server/db/schema/site-settings.ts`, `server/services/site-settings.ts`, `shared/types/site-control.ts`, `shared/validation/site-control.ts` — singleton site settings/translations, public status/admin update services, and schemas
- `app/components/AdminResourceFilters.vue`, `app/components/AdminResourceTable.vue`, `app/components/AdminResourcePagination.vue`, `app/components/AdminResourceExport.vue`, `app/composables/useAdminResourceQuery.ts`, `app/composables/useAdminResourcePagination.ts`, `app/composables/useAdminExport.ts`, `app/types/admin-resource.ts` — reusable admin resource filter card with URL query sync, table/cards, range pagination, and spreadsheet export components
- `shared/validation/pagination.ts`, `shared/types/pagination.ts`, `server/utils/xlsx.ts`, `server/services/verifications-export.ts`, `server/api/admin/verifications/export.get.ts` — shared pagination contracts, XLSX builder, localized verification export, and export endpoint
- `server/api/site/status.get.ts`, `server/api/admin/site-control/`, `server/middleware/site-gate.ts`, `app/middleware/site-control.global.ts`, `app/composables/useSiteStatus.ts` — public status API, admin APIs, public API 503 gate, page redirect middleware, and cached status composable
- `app/components/SiteRibbon.vue`, `app/components/AdminSiteControlForm.vue`, `app/pages/admin/site-control.vue`, `app/pages/coming-soon.vue`, `app/pages/maintenance.vue`, `app/layouts/status.vue` — global ribbon, admin controls, and localized status screens
- `server/db/migrations/0016_site_control.sql` — site settings/translations tables, role permission columns, singleton seed, and announcements-based permission backfill
- `server/api/products/index.get.ts`, `server/api/products/[slug].get.ts` — public product API
- `server/utils/cursor.ts` — keyset cursors for `(created_at, id)` ordering
- `shared/types/products.ts`, `shared/validation/products.ts`, `shared/utils/text.ts` — public product contracts, schemas, and excerpt helper
- `shared/config/verification.ts` — verification constants documented in `FEATURE_MAP.md`, including the current key and algorithm versions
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
- `app/pages/reviews/index.vue`, `app/pages/reviews/[slug].vue` — public reviews listing/filtering with clear-filters/result count/large-screen category sidebar, and detail/related-products page with large-screen details sidebar and fallback indication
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
- Shop redemption/expiry: `shop_items` has `expiry_enabled`/`expiry_days`; purchasing (`POST /api/shop/items/:id/redeem`) creates `user_inventory` with inherited `expiresAt` when enabled, stores random `redemptionCode` but does not return it; customer inventory/order APIs return `redemptionCode: null` until status `redeemed`. Overdue available inventory is lazily marked `expired` on reads/redeem; redemption (`POST /api/account/inventory/:id/redeem`) marks `redeemed`/`redeemedAt` and returns the secret, with a coupon-like reveal modal on `/account/inventory` and code shown on the redeemed card/order; admin views still see codes. All item types currently share this generic completion flow; type-specific physical delivery redemption is deferred.
- In-app admin/developer documentation was added on 2026-12-27 at `/admin/docs` and `/admin/docs/[slug]`: staff-only Documentation sidebar category (`useAppNavigation`), docs parent layout with local guide navigation (`app/pages/admin/docs.vue`), localized index with search and guide cards (`index.vue`), structured guide article renderer with table of contents and previous/next navigation (`[slug].vue`), shared doc metadata (`shared/config/docs.ts`), `useDocs` localized content resolver (`app/composables/useDocs.ts`), and `AdminDocBlocks` for paragraphs, lists, steps, tables, callouts and code. Content lives under `docs` in both localization files with seven guides: verification, claims-invalidations, loyalty-shop, bulk-operations, catalogue-content, access-security, developer-guide, plus overview sections and glossary. SSR and browser checks confirmed localized 200 pages, sidebar category, search filters and no-results, article sections/tables/code, breadcrumbs, mobile 390px layout, and no hydration or runtime errors.
- Monochrome geometric theme was verified on 2026-12-28: primary/secondary/status tokens are pure black in light mode and pure white in dark mode, every visible element has zero border radius, cards/overlays use hard 1px borders with no resting shadows, hard offset shadows and translate feedback appear only on hover/focus/active interactions for cards, primary buttons, and inputs, primary buttons/inputs use inverted contrast text, and both public/admin pages work in LTR/RTL and mobile. Headless Chrome checks covered login, public coming-soon, verification, admin dashboard, verifications table/popover, dark mode, Arabic mobile, no overflow, and no console/runtime errors; `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` passed.
- Central admin resource filters were verified on 2026-12-28: `AdminResourceFilters` accepts text, select, date and date-range searchables, renders a controls card with an actions slot, pushes filters to URL query parameters via queued `router.replace`, and all filterable admin resources derive queries/filtering from `route.query` through `useAdminResourceQuery`. Applied to products, categories, reviews, users, roles, media, shop items/orders/inventory/transactions, verifications, claims, invalidations, and segment-scoped claim/invalidation/verification pages; verifications keeps pagination/export in the filter actions slot and manual refresh buttons were removed from filtered views. Headless Chrome checks (105 assertions) covered URL updates, direct-URL prefill/filtering, API query propagation, debounced text, selects, date and date-range fields, rapid multi-field updates, segment-scoped filters, default-value query cleanup, Arabic RTL, mobile layout, and no runtime/console errors; `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` passed.
- Admin verifications table/pagination/export was verified on 2026-12-28: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` passed. API checks covered paginated `{items,total,offset,limit}` responses, offset/limit validation, all filters, anonymous export rejection, and filtered/all/arabic XLSX files with valid ZIP/XML, localized headers, and correct row counts (including a temporary 200-record dataset). Headless Chrome checks (40 assertions) covered responsive table vs cards, localized date/time, previous/next range navigation, clickable summary range edits (`1-50/200` through `1-200/200` and custom `1-150/200`), validation errors, automatic filter refresh with reset to offset 0, filter-card placement of pagination and export buttons, removal of the manual refresh button, filtered/all downloads with expected request queries and valid XLSX files, Arabic RTL, segment page, mobile layout, and no runtime/console errors; temporary verification rows were deleted and the local database restored to its prior 17 records.
- Site control staff bypass was verified on 2026-12-27: state gating applies to anonymous visitors and signed-in customers while active staff sessions bypass page redirects and public API 503 gates. API/SSR checks (41 assertions) covered coming soon/maintenance for anonymous, customer, and staff sessions, verification exception/blocking, API gating and exemptions, and restoration of the existing local coming-soon settings. Headless Chrome checks (20 assertions) covered staff client-side navigation under maintenance, customer redirects under maintenance/coming soon, Arabic RTL, ribbon visibility, and no runtime errors.
- Site control was verified on 2026-12-27: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` passed. State/API checks covered live/coming soon/maintenance redirects in English/Arabic, verification route exception under coming soon, verification and public API 503 gating (`SITE_COMING_SOON`/`SITE_MAINTENANCE`) and exemptions, maintenance HTTP 503 page, live status-page redirects, ribbon resolution/rendering, admin API validation, auth requirements, and restoration to live with cleared ribbon. Headless Chrome checks (87 assertions) covered admin dashboard/sidebar grouping, lazy form hydration and client validation, saving states/messages, state badges, public client/SSR redirects, verification exception, ribbon on public/status/login/admin pages, English/Arabic/RTL, 390px layouts, docs guide, announcements eyebrow, and no console/runtime errors. Permission checks (17 assertions) covered read-only and no-permission staff roles, API 401/403 behavior, read-only page rendering, and temporary role/user cleanup.
- Public website polish was verified on 2026-12-27: `/`, `/ar`, `/products`, `/ar/products`, `/products/[slug]`, `/ar/products/[slug]`, `/reviews`, `/ar/reviews`, `/reviews/[slug]`, `/ar/reviews/[slug]`, `/about`, `/ar/about`, `/contact`, and `/ar/contact` all render 200; headless Chrome checks (264 assertions) covered English/Arabic LTR/RTL, desktop `@6xl` sidebars and mobile hidden sidebars with no horizontal overflow, footer sitemap links/accessible labels in anonymous and staff shells, review search no-results/clear/category filtering, sidebar category navigation, footer contact navigation, mobile menu contact link, and no runtime/console errors. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` passed.
- Site-wide breadcrumbs use `app/components/AppBreadcrumbs.vue` (`UBreadcrumb`) with automatic Home/Account/Dashboard root selection, real ancestor links, localized accessible label/direction-aware separators, and non-link current page (`aria-current="page"`). Dynamic trails include product, batch, item, segment, claim, invalidation, user/role/category/review/shop item/order/inventory context; generic back buttons were replaced across public/account/admin pages, and `PagePlaceholder` accepts optional breadcrumbs. Headless Chrome checks (12 assertions) covered product/admin hierarchy trails, Arabic `/ar` root links, ancestor click navigation, list/detail rendering, and no runtime exceptions.
  Redemption/expiry behavior was verified on 2026-12-26 with temporary batch/item/segment/claim/customer/shop-item rows removed afterward. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` passed.

- API checks (22 assertions) covered admin expiry validation/creation/update, public expiry exposure, purchase snapshot expiry, hidden secrets in purchase/inventory/order customer APIs, stored secret reveal on redemption, redeemed persistence, double-redeem rejection, disabled expiry inheritance, existing inventory unaffected by item edits, overdue auto-expiry/hidden secret, expiry rejection, and admin code visibility.
- Headless Chrome checks (14 assertions) covered prefilled admin expiry toggle/duration fields and toggle behavior, shop detail/checkout expiry notes, purchase success without secret exposure, hidden customer order/inventory states, redeem reveal modal with exact stored code, redeemed card reveal, persistence, and no runtime exceptions.
- Migration `0015_milky_daimon_hellstrom` adds `shop_items.expiry_enabled`/`expiry_days` and their checks.

Comprehensive backend/frontend audit was run on 2026-12-27 with temporary fixtures cleaned up. `pnpm db:generate` reported no schema drift; `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` passed.

- SSR/API audit (10 groups) confirmed all public, customer/account, and admin pages render 200 in English and Arabic; all public/customer/admin read APIs return JSON; anonymous/customer admin APIs and anonymous account/admin pages are rejected.
- Headless Chrome route crawl (128 routes: 92 admin, 14 customer, 22 public, both locales/RTL) confirmed navigation, hydration, h1 presence, and no runtime/console errors. Fixed admin category/review form hydration mismatches by SSR-prefetching `/api/admin/{categories,reviews}/options` and avoiding pending-only skeleton branches; wrapped parent admin/account route `NuxtPage` roots to eliminate transition root warnings.
- Edge/mobile audit (14 assertions) confirmed 404/400 handling for missing pages/APIs/invalid UUIDs and no horizontal overflow or runtime exceptions at 390px in key English/Arabic pages. Category/review option selectors populate client-side after the hydration fix.

- Bulk operations use one central columnar CSV pipeline (`/api/admin/bulk`, shared `AdminBulkOperation` UI). Row 1 is the column-name header; row 2 is the single configuration record (only row 2 is read for `processType`, `reason`, `notes`, `segmentId`); the `units` column is read from row 2 downward, one security code per row. Template row 2 is a localized per-column explanation row (each cell documents required/optional rules for its column) meant to be deleted or replaced with configuration; quoted/comment lines beginning with `//`/`#` and blank lines are ignored. Each resource exposes its own list of action-specific template downloads with tailored headers: segment (`processType,units,segmentId` for `replace`/`remove_replacement`), invalidations (`processType,reason,notes,units,segmentId` for `invalidate`; `processType,units,segmentId` for `delete_invalidation`), claims (`processType,reason,units,segmentId` for `revoke_claim`; `processType,units,segmentId` for `unrevoke_claim`). Process types: `replace`, `remove_replacement`, `invalidate`, `delete_invalidation`, `revoke_claim`, `unrevoke_claim` (camelCase aliases such as `removeReplacements` accepted). There is no undo behavior: active replacements are hard-deleted via `DELETE /api/admin/segments/:id/replacements/:assignmentId` or bulk `remove_replacement` and batches via `DELETE /api/admin/segments/:id/replacement-batches/:batchId`, restoring previous/original codes and removing empty batch metadata. Legacy per-action bulk endpoints, undo endpoints, undo bulk type, and the separate batch-replacement endpoint/UI/template were removed. Claim unrevocation (`POST /api/admin/claims/:id/unrevoke`, bulk `unrevoke_claim`, claim-detail Unrevoke action/modal) reactivates the original claim row, clears revocation fields, restores points via opposite `claim_unrevocation` credit ledger, writes `claim.unrevoked` notification, and rejects active claims or conflicts with an existing active claim for the unit.
- All route data fetches now use lazy fetching (list, detail, form, and dashboard pages), with `AppPageSkeleton`/`AppFormSkeleton` skeletons, localized screen-reader loading status, pending placeholders for filter/category/customer/role options, and the Nuxt loading indicator.
- Heavy components (`MarkdownEditor`, `MediaPicker`, `MediaUploadForm`, `RolePermissionsEditor`, `AdminAnnouncementForm`, `AdminCategoryForm`, `AdminReviewForm`, `AdminShopItemForm`) are lazily loaded behind `<Suspense>` skeleton fallbacks.
- SSR checks confirmed all 48 public/admin/account routes render real data (no skeleton leakage) and missing public detail routes return 404; headless Chrome checks (12 assertions) confirmed client-side navigation skeletons appear for delayed review/product detail fetches, skeletons are replaced by content, lazy components mount, and no runtime exceptions occur. Client-side navigation to a missing product also renders the Nuxt 404 page.

Redundancy, deletion, claim revocation, and bulk tools were verified on 2026-12-26 with temporary batch/item/segment/claim/customer rows removed afterward. `pnpm format:check`, `pnpm lint`, and `pnpm typecheck` passed.

- API checks (40 assertions) covered per-item redundancy 15% (120 units -> 18 reserve/138 slots) and disabled (50 -> 50), segment snapshot reporting, single replacement deletion/reactivation, batch replacement deletion, invalidation hard delete, claim revocation with insufficient-points rejection, contra debit ledger/notification/audit fields, re-claim after revocation preserving both rows, and earlier per-action bulk behavior.
- Unified central bulk checks on 2026-12-26 (21 API assertions + 10 browser assertions) confirmed row-1 headers and row-2 per-column explanation rows, config read only from row 2, multiple `units` rows from row 2 downward for `replace`, `remove_replacement`, `invalidate`, `delete_invalidation`, `revoke_claim`; camelCase `removeReplacements` alias; replacement batch grouping/empty-batch cleanup; specific missing-code errors; customer 403; hard-delete replacement assignment and batch endpoints restoring previous codes and removing batch metadata/history; removal of undo endpoints/bulk type/UI buttons; per-resource lists of action-specific template downloads (segment: replace/remove_replacement; invalidations: invalidate/delete_invalidation; claims: revoke_claim); removal of legacy batch-replacement UI/endpoint; and no UI exceptions.
- Headless Chrome smoke checks (7 assertions) covered redundancy controls/live preview, claims bulk tool/status filter, claim detail revoke action, invalidations unified bulk tool, segment replacement batch history/unified bulk tool, admin transactions page, and no runtime exceptions.

Claim unrevocation was verified on 2026-12-26 with temporary batch/item/segment/claim/customer rows removed afterward. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` passed.

- API checks (14 assertions) covered claim award/revoke/unrevoke ledger debit/credit symmetry, revoked vs active status transitions, revocation-field clearing, `claim_unrevocation` credit and `claim.unrevoked` notification, no duplicate claim row, 403 for customers, `CLAIMS_NOT_REVOKED`, conflict rejection (`CLAIMS_ALREADY_CLAIMED`) when a new active claim exists after re-claiming, and bulk `unrevoke_claim` success/error behavior.
- Headless Chrome checks (8 assertions) covered claims template downloads for revoke/unrevoke, revoked claim detail showing Unrevoke instead of Revoke, confirmation modal, active status refresh, opposite credit ledger persistence, re-revoke availability, and no runtime exceptions.
- Migration `0014_stale_captain_cross` added `claim_unrevocation` to the loyalty transaction type enum.

The initial motion and micro-interaction layer was added on 2026-12-26. `pnpm format:check`, `pnpm lint`, and `pnpm typecheck` passed.

- Headless Chrome checks (7 assertions) confirmed staggered entrance animations, hover card lift/shadow, image zoom transition, page transition classes on client navigation, Arabic RTL preservation, reduced-motion disabling of animations/transitions/smooth scroll, and no runtime exceptions.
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

## Scope boundary

The legacy `Architecture/` directory and its planned-feature lists have been removed. Do not treat any feature not documented as implemented in `FEATURE_MAP.md` as pending work or a requirement. New scope comes only from explicit user requests and must be documented in `FEATURE_MAP.md` when implemented.

## Maintaining this memory

Update this file after meaningful milestones, verified environment changes, or durable decisions. Keep it concise and current. Put durable implementation rules in `AGENTS.md` and authoritative business/technical specifications in `FEATURE_MAP.md`; do not turn this file into an activity log.
