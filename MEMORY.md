# Project Memory

Last updated: 2026-12-18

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

**Phase 1 foundation and database, Phase 2 authentication, the navigation shell, and the public product pages are complete. Next up are the administrative product pages, then role/permission management.**

The repository began as the minimal Nuxt starter. The foundation was added without recreating the application.

| Area                              | State                        | Notes                                                                                      |
| --------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------ |
| Nuxt and TypeScript               | Initialized                  | Nuxt 4 application with Vue and TypeScript                                                 |
| Nuxt UI and styling               | Initialized                  | Nuxt UI, Tailwind CSS, semantic colors, and a basic app shell                              |
| Icons                             | Initialized                  | Lucide is bundled locally through `@iconify-json/lucide`                                   |
| Localization                      | Initialized                  | English and Arabic messages, localized routes, language switching, and date/number formats |
| RTL/LTR                           | Initialized and smoke-tested | English is LTR; Arabic is RTL                                                              |
| Environment validation            | Initialized                  | Zod schema validated during Nitro startup                                                  |
| Linting and formatting            | Initialized                  | Nuxt ESLint, Prettier integration, and Nuxt UI Tailwind rules                              |
| Typechecking and build            | Initialized and passing      | Package scripts are available                                                              |
| Custom commit script              | Initialized                  | Runs lint, typecheck, and build before Git commit                                          |
| PostgreSQL/Drizzle                | Initialized and migrated     | Full schema from `Architecture/Data Model.md`; initial migration applied to local DB       |
| Permission registry               | Initialized                  | `shared/permissions.ts` is the single source of truth for permission keys                  |
| Authentication/authorization      | Initialized and smoke-tested | OTP login, sealed sessions, root user, route guards, permission-aware navigation           |
| Public product pages              | Implemented and verified     | Catalogue with infinite scroll, product detail page, English fallback, keyset paging       |
| Product and production features   | Admin pages not started      | Public pages done; search and category filtering in the catalogue are still pending        |
| Verification and loyalty features | Not started                  | Follow the process and feature specifications                                              |
| Nuxt Studio and Cloudflare R2     | Not started                  | Later editorial/media milestone                                                            |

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
- `app/pages/login.vue` — OTP request/verify flow with redirect handling
- `app/pages/admin.vue`, `app/pages/account.vue`, `app/pages/notifications.vue` — protected route parents/pages
- `server/api/auth/request-otp.post.ts`, `server/api/auth/verify-otp.post.ts`, `server/api/auth/me.get.ts` — authentication API
- `server/services/auth.ts`, `server/services/auth-otp.ts` — user/session serialization and in-memory OTP challenges
- `server/utils/auth.ts` — `requireAuth()` and `requirePermission()`
- `shared/utils/auth.ts`, `shared/validation/auth.ts`, `shared/types/auth.ts` — shared identifier normalization, schemas, and session types
- `shared/types/auth-session.d.ts` — augments `nuxt-auth-utils` session user
- `scripts/create-root-user.ts` — creates or refreshes the local root test account
- `scripts/seed-demo-products.ts` — idempotent local demo catalogue (`pnpm db:seed:demo-products`, `-- --clean` to remove)
- `app/components/LocaleSwitcher.vue` — locale switching through `setLocale()`
- `app/pages/index.vue` — localized foundation status page
- `app/pages/products/index.vue`, `app/pages/products/[slug].vue` — public catalogue and product page
- `app/components/ProductCard.vue`, `app/components/ProductImage.vue` — vertical product card and placeholder image (R2 comes later)
- `app/composables/usePublicProducts.ts`, `app/composables/useInfiniteScroll.ts` — first page through `useFetch`, later pages appended on scroll
- `server/services/products.ts` — public product queries with the English fallback
- `server/api/products/index.get.ts`, `server/api/products/[slug].get.ts` — public product API
- `server/utils/cursor.ts` — keyset cursors for `(created_at, id)` ordering
- `shared/types/products.ts`, `shared/validation/products.ts`, `shared/utils/text.ts` — public product contracts, schemas, and excerpt helper
- `shared/config/locales.ts` — single source of truth for locale metadata and validation
- `localization/en.json` — English UI messages
- `localization/ar.json` — Arabic UI messages
- `localization/i18n.config.ts` — fallback behavior and date/number formats
- `server/utils/env.ts` — the only application location accessing `process.env`
- `server/plugins/env.ts` — fail-fast environment validation during server initialization
- `server/db/index.ts` — lazy PostgreSQL connection and Drizzle client
- `server/db/schema/index.ts` — single schema entry point for Drizzle Kit and the server client
- `server/db/schema/*.ts` — domain schema modules (`roles`, `users`, `notifications`, `categories`, `products`, `batches`, `verifications`, `claims`, `invalidations`, `reviews`, `shop`, `loyalty`)
- `server/db/migrations/` — initial SQL migration and Drizzle Kit metadata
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
- The defined environment variables are `DATABASE_URL` and optional `NUXT_APP_SECRET` (minimum 32 characters when set). Nuxt generates a development app secret automatically, but `.env` contains a local value so sessions survive restarts.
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
- The database schema is fully defined in `server/db/schema/` and synchronized with `Architecture/Data Model.md`. The initial migration (`server/db/migrations/0000_busy_prism.sql`) creates 23 tables and 11 PostgreSQL enums.
- The permission-class table is named `roles`; `users.role_id` assigns a role. `users.staff` distinguishes staff from customers, and `users.is_root` is the per-user root flag. No roles are seeded by migration; all role permission booleans default to `false`.
- Identifier rules enforced by checks: staff must have an email; customers must have a phone; the other identifier is optional; customers cannot have a `role_id`.
- `shared/permissions.ts` defines all permissions (including `verifications_read` and `shop_orders_refund`). Role columns mirror the registry via a compile-time type guard in `server/db/schema/roles.ts`.
- Translation tables exist for products, categories, reviews, and shop items. `batches.label` is a plain string; batch translations were deferred.
- `notifications` stores a text `type` and `jsonb` `data` (default `{}`); notification text is localized in the frontend.
- `loyalty_transactions` has typed nullable `shop_order_id` and `claim_id` foreign keys with a check preventing both being set.
- Reserve-code assignments (`code_assignments`) are intentionally deferred to the verification-engine implementation.
- Authentication uses `nuxt-auth-utils` sealed cookie sessions. Staff sign in by email; customers sign in by Saudi phone. There is no registration route.
- OTP challenges are held in memory with a 10-minute TTL and five-attempt limit. Development logs the code as `[auth] OTP for <channel> <identifier>: <code>`; the API never returns it.
- Successful OTP verification does not mark the email or phone as verified, matching the architecture requirement to keep verification state separate from login.
- Login supports only active accounts: email lookup requires `staff = true`, phone lookup requires `staff = false`.
- Protected routes preserve a safe internal redirect target. `/admin` requires a staff session; `/account` requires any authenticated user.
- The root test user is created with `pnpm db:create-root` (default `root@example.com`) and is not seeded by a migration.
- The permission-aware navbar reads effective permissions from the session. Root users bypass ordinary checks. Role/permission management is not built yet.
- Signed-in users get a persistent top bar at every breakpoint and a desktop sidebar beneath it. The sidebar is part of the page flow (`sticky` under the 4rem top bar); below `xl` the same navigation opens as a start-side slideover. Signed-out visitors get the public header.
- The desktop sidebar can collapse to an icon rail; the choice is persisted in the `sidebar-collapsed` cookie. Collapsed groups open in popovers/tooltips whose side flips for RTL.
- Theme and language switching live in the sidebar's Settings section for signed-in users. The top bar holds the notifications bell and the user menu (notifications, workspace/account, logout).
- Theme switching uses Nuxt UI's color-mode integration (`UColorModeButton`).
- Public product pages only show active products (`products.status = true`) that have an English translation. Translations resolve active locale, then English; each product carries the locale that actually resolved so the UI can mark fallback content.
- Product URLs use the localized slug. The product page accepts the active-locale slug or the English slug; an Arabic slug does not resolve under the English locale.
- Cards show a short description derived from `description` with `createExcerpt()` (160 characters, cut at a word boundary). There is no separate short-description column.
- The catalogue pages with keyset cursors on `(created_at, id)`, both truncated to milliseconds so rows sharing a millisecond are never skipped. Do not switch it to offset paging.
- The product page's review section lists published reviews linked to any of the product's categories. Reviews linked directly through `review_products` are not included yet, and there are no published reviews or review detail page yet (the route is a placeholder).
- Product images are a CSS placeholder in `ProductImage.vue`; the products table has no image column yet. R2 and an R2 simulator for development are planned.
- The local database currently holds the demo catalogue (4 categories, 18 products, two without an Arabic translation). Remove it with `pnpm db:seed:demo-products -- --clean`.

## Last verified state

On 2026-12-18, all of these commands passed:

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm build
pnpm db:generate   # reported "No schema changes, nothing to migrate"
```

The database schema was applied to the local `new_platform` database on the same day:

- `pnpm db:migrate` applied `server/db/migrations/0000_busy_prism.sql` (journal count: 1).
- The `public` schema contains 23 tables and 11 PostgreSQL enums, with all expected unique indexes and check constraints.
- In a rolled-back transaction, defaults were verified for roles (level 0, all permissions false), staff, and customers. Constraint checks were verified for user identifier/role rules, duplicate email/phone, duplicate claim and invalidation keys, verification failure-reason consistency, shop price, and loyalty transaction reference/points rules. No test rows remained.

The previous day's foundation verification passed the same check commands and confirmed English/RTL rendering on `/` and `/ar`. The dev server and Drizzle Studio were stopped; restart them with `pnpm dev` and `pnpm db:studio`.

Authentication was smoke-tested on 2026-12-18:

- `/login` and `/ar/login` returned 200 after escaping the `@` character in localized placeholders.
- Protected `/admin` and `/account` routes redirected unauthenticated requests to `/login?redirect=...`; `/admin` also rejected a customer session.
- The root user `root@example.com` requested and verified an OTP, received a session, loaded `/admin` and `/ar/admin`, and logged out through the session endpoint.
- A temporary customer with phone `+966500000009` signed in by phone, loaded `/account`, was rejected from `/admin`, and was deleted afterward.
- Unknown email and phone identifiers returned `AUTH_ACCOUNT_NOT_FOUND`; customer email login was rejected.
- OTP codes were confirmed to appear only in development server logs.

## Next milestone: administrative product pages

The public product pages are in place. Next come the administrative product pages listed in `Architecture/Structure.md` (list, create, detail, edit, translations, categories), which will replace the demo-data script as the way to manage the catalogue. Catalogue search and category filtering are still pending on the public side.

After that, implement role/permission management following `Architecture/Permissions.md`: role CRUD with the centralized registry, administrative hierarchy enforcement, user role assignment, `requirePermission()` usage on protected APIs, and the finalized permission-filtered navigation. Keep the existing session and route guards.

## Later implementation order

Follow the phases in `Architecture/Features.md` rather than building large portions of the application at once:

1. Infrastructure — complete
2. Authentication and authorization — authentication complete; role management pending
3. Product and production management — public pages complete; admin pages next
4. Verification engine
5. Claims and loyalty
6. Public content
7. Loyalty shop
8. Administration and reporting

## Maintaining this memory

Update this file after meaningful milestones, verified environment changes, architectural decisions, or changes to the next task. Keep it concise and current. Put durable implementation rules in `AGENTS.md` and authoritative business/technical specifications in `Architecture/`; do not turn this file into an activity log.
