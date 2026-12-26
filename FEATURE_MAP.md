# Feature Map & Business Logic

This is the single authoritative guide for the implemented application. The current codebase is the baseline: document and extend only what is actually implemented here. The legacy `Architecture/` directory has been removed; ignore any old plans or unimplemented feature notes from it.

When a feature, route, permission, data rule, or UI behavior changes, update this file in the same change. Do not create a conflicting source of truth.

---

## 1. Product Overview

Verify & Reward is a bilingual counterfeit-protection, product-verification, and customer-loyalty platform. Production staff create batches, items, and segments; printed QR links and per-unit security codes let customers verify authenticity and claim eligible units for loyalty points. Staff administer the catalogue, editorial reviews and categories, media, announcements, verification history, claims, invalidations, users and roles, the loyalty shop, inventory, orders, refunds, and loyalty ledger.

### Stack and runtime

- Nuxt 4, Vue, and TypeScript; Nuxt UI + Tailwind CSS + Lucide icons.
- PostgreSQL with Drizzle ORM and Drizzle Kit migrations (`server/db/schema/`, `server/db/migrations/`, run through migration `0013_giant_blockbuster`).
- Zod for server environment and input validation.
- `nuxt-auth-utils` sealed-cookie sessions.
- Nuxt i18n with English (`en`, LTR, `/`) and Arabic (`ar`, RTL, `/ar`); English is default and fallback.
- Cloudflare R2 (S3-compatible) media storage with bundled local simulator (`pnpm r2:start|stop|status`).
- SMTP email delivery for non-development OTP codes, with optional DKIM signing and `pnpm mail:dns`.
- ESLint, Prettier, custom checked commit script, standalone Nuxt Node build.

### Commands

```bash
pnpm install
pnpm dev
pnpm lint
pnpm typecheck
pnpm build
pnpm format:check
pnpm format
pnpm db:generate
pnpm db:migrate
pnpm db:studio
pnpm db:create-root
pnpm db:seed:demo-products
pnpm r2:start | pnpm r2:stop | pnpm r2:status
pnpm mail:dns
pnpm commit -- "Describe the change"
pnpm build:stage
```

Required pre-commit checks are lint, typecheck, and build. `pnpm commit` runs them and does not stage files. `pnpm build` also runs `db:create-root`.

### Environment and secrets

All application environment access goes through `server/utils/env.ts` and fails fast during Nitro startup (`server/plugins/env.ts`). Never expose credentials, database URLs, R2 keys, `NUXT_APP_SECRET`, SMTP credentials, or verification master secrets to clients or commit them.

Key variables: `DATABASE_URL`, `NUXT_APP_SECRET`, `VERIFICATION_MASTER_SECRETS` (positive key versions mapped to canonical base64 32+ byte secrets; current version required), `PUBLIC_SITE_URL`, `ROOT_USER_EMAIL`, SMTP variables (`SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`), R2 variables (`R2_URL`, `R2_PORT`, `R2_BUCKET`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, optional `R2_PUBLIC_URL`), mail DNS variables (`MAIL_DOMAIN`, `MAIL_HOST`, `DKIM_SELECTOR`, `DKIM_PRIVATE_KEY_PATH`, `DMARC_RUA`, `DMARC_POLICY`), and `NODE_ENV`.

### Staging deployment

`scripts/build-stage.sh` pulls the local repo (`git pull --ff-only`), syncs the remote `/home/deploy/new-platform` repo, runs `pnpm install --frozen-lockfile`, regenerates and applies migrations on staging, builds locally, uploads `.output` to `/home/deploy/apps/new-platform/releases/<timestamp>-<hash>`, atomically switches `current`, restarts systemd service `new-platform`, and verifies it is active.

---

## 2. UI Feature Standard (New Norm)

Every new or changed UI feature must implement the following, not only a happy-path screen:

1. **Localization and direction**
   - Add identical translation-key structures to `localization/en.json` and `localization/ar.json`.
   - No hardcoded user-facing strings in Vue; use locale-aware date/number formatting; verify LTR and RTL layouts; use logical CSS properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`).
2. **Data loading and SSR**
   - Use `useLazyFetch` / `useLazyAsyncData` for route data so client navigation renders immediately with a skeleton while SSR still prefetches data before HTML is sent.
   - Detail pages must handle server errors (catch and throw `createError({ statusCode, fatal: true })` on server) and client fetch errors (throw in an error watcher) so missing/deleted records reach the Nuxt error page instead of a blank view.
   - List/search/filter pages must keep existing content visible during refresh and show their existing empty/error/retry states.
   - Prefetch/skeleton behavior for dependent option lists (categories, products, customers, roles, permissions) must not leave empty selectors without feedback; disable the control or show a localized skeleton while pending.
3. **Loading, empty, error, success states**
   - Show skeleton UI, not blank space or frozen old content. Reuse `AppPageSkeleton` (detail/form/grid/list/dashboard variants), `AppFormSkeleton`, or local `USkeleton` loops.
   - Mark loading regions `aria-busy="true"` and expose a localized status (`role="status"`, `:aria-label="t('common.loading')"` or `sr-only` text).
   - Provide actionable retry controls on fetch errors and localized empty states with next-step actions.
   - Buttons that submit/perform mutations show `:loading` and prevent duplicate submission.
4. **Lazy loading**
   - Route-level code splitting is the Nuxt default; do not eagerly import page-specific heavy UI.
   - Wrap heavy/conditional components (`MarkdownEditor`, `MediaPicker`, `MediaUploadForm`, `RolePermissionsEditor`, administrative forms, future rich editors/pickers/charts) with Nuxt `Lazy` components and `<Suspense>` fallback skeletons.
   - Keep layout-critical navigation/header/menu components eager.
   - Use responsive media sizing and `loading="lazy" decoding="async"` for non-critical images.
5. **Motion and interaction**
   - Use the shared motion layer in `app/assets/css/main.css` and Nuxt page/layout transitions. Existing utilities: `motion-rise`, `motion-stagger`, `motion-card`, `motion-image`, `motion-arrow`, `motion-icon`, `motion-pop`.
   - Keep motion subtle and performance-friendly; avoid animation libraries unless CSS transitions cannot meet the need.
   - Every animation/interaction must be disabled by `prefers-reduced-motion: reduce`, and hover-only transforms should remain appropriate for pointer devices.
   - Provide clear focus states, keyboard accessibility, and responsive behavior. Test English LTR and Arabic RTL, mobile width, and no horizontal overflow.
6. **Verification**
   - Run `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, and `pnpm build`.
   - Manually/API/browser check loading skeletons, loaded content, empty states, error/retry paths, mutations, both locales, RTL/LTR, responsive layout, and no runtime exceptions.
   - Clean up temporary rows/files and preserve local demo data unless intentionally changed.

---

## 3. Current Feature Map (Implemented)

Routes use the locale prefix behavior above (Arabic `/ar/...`). Unimplemented admin/account catch-all paths render `PagePlaceholder` blocks; `/about` is placeholder content.

### Public and customer features

| Area             | Routes                                                                        | Implemented behavior                                                                                                                                                                                                                                                                                                                                              |
| ---------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home             | `/`                                                                           | Platform milestones, category shortcuts from `/api/categories`, explore links to products/reviews/shop/account. Loading skeletons for category shortcuts.                                                                                                                                                                                                         |
| Catalogue        | `/products`, `/products/[slug]`                                               | Active products with English fallback; 10-item first page plus infinite-scroll keyset pagination (max 50); product detail with category links, description, rendered Markdown content, latest three published reviews (direct product links first, then categories). Staff with `products_update` see inline product-history/content editing on the product page. |
| Categories       | `/categories/[slug]`                                                          | Active category with active-locale → English fallback, products and published reviews, `#reviews` anchor; archived categories hidden; fallback indicator.                                                                                                                                                                                                         |
| Reviews          | `/reviews`, `/reviews/[slug]`                                                 | Published reviews list, debounced search, category filter, fallback indicator; detail with Markdown content, categories, related active products, staff edit link with `reviews_update`.                                                                                                                                                                          |
| Verification     | `/verify/[segmentId]`                                                         | Product info, six-character security code check, success/failure, scan count/dates, escalating scan warnings, phone-OTP claim flow when loyalty enabled and unclaimed; product Markdown content rendered below.                                                                                                                                                   |
| Loyalty shop     | `/shop`, `/shop/[id]`, `/shop/checkout?item=`, `/shop/orders`                 | Active shop items with fallback; detail, stock/availability, redemption instructions; authenticated checkout confirmation using points (customers); customer order history with status, points, inventory code and links.                                                                                                                                         |
| Authentication   | `/login`                                                                      | Email or Saudi phone identifier, 6-digit OTP request/verify, resend cooldown countdown, safe internal redirect handling; no registration route. Auth layout.                                                                                                                                                                                                      |
| Customer account | `/account`, `/account/profile`, `/account/inventory`, `/account/transactions` | Overview/points/contact/status; profile self-service (see §4.2); customer reward inventory with redemption codes/instructions/status/expiry and mark-redeemed action; personal loyalty ledger. Customer-only rewards/shop behavior enforced server-side.                                                                                                          |
| Notifications    | `/notifications`                                                              | Authenticated in-app inbox for claim, shop order/refund, and announcement notifications; mark one/all unseen; unread badge in top bar.                                                                                                                                                                                                                            |

### Admin features

Staff routes require authentication plus admin/staff middleware and page permissions. Dashboard quick-access groups appear in order: **Catalogue → Content → Verification process → Loyalty → Administration → Settings**; Claims are under Loyalty and Administration is directly above Settings. Settings in the sidebar contains profile, theme, and language controls.

| Area                  | Routes                                                                                                                                                             | Implemented behavior                                                                                                                                                                                                                                                                                 |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dashboard             | `/admin`                                                                                                                                                           | Status/role/permission summary, permission-aware quick-access cards, catalogue category chips; loading skeleton for category chips.                                                                                                                                                                  |
| Products              | `/admin/products`, `/admin/products/[id]/edit`                                                                                                                     | Permission-aware product search/list; per-locale translations (name, slug, description, Markdown content), media-library image, content save. Product creation/detail/archive are not implemented pages.                                                                                             |
| Batches               | `/admin/batches`, `/admin/batches/create`, `/admin/batches/[id]`                                                                                                   | Batch card list, create batch with unique number/label, detail with items and add-product-to-batch form; segments generated automatically by quantity; loyalty program/points validation.                                                                                                            |
| Items                 | `/admin/items/[id]`                                                                                                                                                | Item detail with product/batch, production quantity, loyalty settings, segments, counts, printable QR/security-code ZIP exports per item/segment, segment deactivation, item deletion when no segment history and batch active.                                                                      |
| Segments              | `/admin/segments/[id]`, `/codes`, `/verifications`, `/claims`, `/invalidations`                                                                                    | Segment overview/stats, status and counts; reserve-code availability, single code replacement by printed security code, centralized CSV bulk replacement/removal, replacement batch history/delete; segment verification/claim history; invalidation list/form and segment deactivation.             |
| Verification process  | `/admin/verifications`, `/admin/claims`, `/admin/invalidations`, detail `[id]` pages for claims and invalidations                                                  | Permission-gated global listings with filters (locale-aware names, product/batch/date/status/reason/search), detail pages with product/customer/unit/segment context and points/reason.                                                                                                              |
| Users and roles       | `/admin/users`, `/create`, `/[id]`, `/[id]/edit`; `/admin/roles`, `/create`, `/[id]`, `/[id]/edit`                                                                 | Full RBAC role/staff-user administration with hierarchy checks, permission editor, status controls, delete protections, permission-aware UI. Admin user edit shows email only for staff; phone is managed only through profile.                                                                      |
| Content and editorial | `/admin/reviews`, `/create`, `/[id]`, `/[id]/edit`; `/admin/categories`, `/create`, `/[id]`, `/[id]/edit`; `/admin/announcements`, `/create`; `/admin/media`       | Review lifecycle (draft/published/archived), translations, cover image, categories/products; category translations, associations, archive/delete guards; announcement composition with audience and localized title/description/CTA; media library upload/edit/delete/in-use protection and pickers. |
| Loyalty shop admin    | `/admin/shop`, `/items`, `/items/create`, `/items/[id]`, `/items/[id]/edit`, `/orders`, `/orders/[id]`, `/inventory`, `/inventory/[id]`, `/transactions`, `/stock` | Overview stats, item CRUD/translations/images/pricing/stock/status, order list/detail and refunds, inventory list/status/code/expiry updates, ledger search/manual adjustment form, stock summary and recent purchase/refund movements.                                                              |

---

## 4. Business Logic and Invariants

### 4.1 Data model baseline

Core tables (all in `server/db/schema/`):

- `users`, `roles` — identity, status, staff/customer flag, root flag, registration status, points balance, role permissions.
- `products` / `product_translations`; `categories` / `category_translations`; `product_categories`.
- `reviews` / `review_translations`; `review_products`; `review_categories`.
- `batches`, `items`, `segments`, `code_assignments`, `code_replacement_batches`, `verifications`, `invalidations`.
- `claims`, `loyalty_transactions` (`claim_revocation` debit and `claim_unrevocation` credit types; claims keep original row with active/revoked status; partial unique index prevents two active claims for the same unit while preserving revoked rows).
- `shop_items` / `shop_item_translations`, `shop_orders`, `user_inventory`.
- `notifications`, `announcements` / `announcement_translations`, `media`.

Important constraints:

- Staff users require `email`; customers require `phone`; customer email is not a credential. Phone is globally unique across staff/customers (`users_phone_unique`); normalized Saudi numbers are used. Customers cannot have a role assignment. Staff phone is optional and locked to that employee account.
- There are no persisted `email_verified`/`phone_verified` flags or timestamps (removed by `0012_hesitant_apocalypse`); identifiers are registered/changed through OTP-validated flows.
- Translation tables hold one row per parent/locale; parent entities are not duplicated. English is the fallback content locale.
- Claims are unique per `(segment, unit_number)`; invalidations preserve history; code assignments have unique slot and active unit rules.
- Loyalty ledger rows always reference a direction/type and point amount; shop order and claim references are typed; balances must equal ledger sums and are updated inside transactions.
- Media deletion is blocked (`MEDIA_IN_USE`) when referenced by users, products, reviews, or shop items.
- Migration history runs `0000_busy_prism` through `0014_stale_captain_cross`; generated SQL and metadata are committed. The folder is excluded from Prettier. Migration `0013` backfills existing segments at the old 10% redundancy formula and adds `verifications_revoke` to roles.

### 4.2 Identity, accounts, and profiles

- **Login:** Staff sign in by email; customers by Saudi phone. Unknown/inactive accounts and customers using email are rejected. No public registration route.
- **OTP:** Codes are 6 digits, 10-minute TTL, 5 attempts, timing-safe comparison, in-memory challenges (globalThis across dev reloads), bound to purpose/channel/identifier; profile challenges are also bound to the requesting `userId`. Development logs `[auth] OTP for <channel> <identifier>: <code>` and never returns codes in API responses. Non-development sends localized email via SMTP; staff email goes to their email, phone/claim/profile-phone OTPs go to `ROOT_USER_EMAIL`. Delivery failure returns `503 AUTH_OTP_DELIVERY_FAILED` without storing challenge.
- **OTP cooldown/rate limits:** Non-development enforces a 120-second resend cooldown per purpose/channel/identifier (`429 AUTH_OTP_RESEND_COOLDOWN`, `Retry-After`, `resendAfterSeconds`); successful verification clears it. Development disables rate limiting/cooldown. Config lives in `shared/config/rate-limits.ts`; public reads 60/min/IP, session 300/min/IP, auth/claim/profile request/verify limits, per-identifier verification limits, verification failed-attempt lockout (10 failures/10 min per IP+segment, 30 failures/10 min per IP), tracking headers/`429 RATE_LIMITED`. Every non-rate-limited verification attempt is still recorded.
- **Root account:** `pnpm db:create-root` requires `ROOT_USER_EMAIL`, updates/promotes/creates the root staff user; root bypasses ordinary permission checks but is still subject to protected-route middleware.
- **RBAC:** Permissions are centralized in `shared/permissions.ts` and mirrored as role columns; API handlers enforce permissions via `requirePermission`/`assertPermission`; hidden UI is not authorization. Claim revocation/unrevocation and bulk claim actions require `verifications_revoke`; invalidation create/delete and replacement operations/deletions require `tokens_revoke`; claims/invalidation/segment viewing uses existing read permissions. Hierarchy rules use role `level`: non-root actors cannot manage roles at/above their own level, create/assign roles at/above their level, grant permissions they lack, modify root/same/higher-level users or themselves; cannot alter own status; role deletion is blocked while assigned (`ROLES_IN_USE`); user deletion is blocked by history (`USERS_HAS_RECORDS`); unique role labels and emails return conflicts. Unimplemented `partners_*` permission columns are reserved schema only and have no feature/API/UI.
- **Profile self-service:** Every active user can update `fullName`; staff can update `jobTitle` and choose media-library avatar; customers cannot set avatar/job title. Changing email/phone uses `POST /api/profile/identifier/request-otp` then `POST /api/profile/identifier/verify-otp`; new identifier must be valid, normalized, unchanged, and globally unique; profile changes are transactional, refresh the session, and invalidate old login. Emails are staff-only; customer email changes return `403 AUTH_FORBIDDEN`/admin `400 USERS_CUSTOMER_EMAIL`. Legacy customer email values may exist in DB but API/session/admin responses expose `email: null` and email login cannot use them. Staff phone is optional; profile is staff-only for avatar media (upload/list through `/api/profile/media` even without media admin permissions).

### 4.3 Catalogue, media, editorial, announcements

- Public products only show active products with an English translation; active locale falls back to English with visible indicator; product slug resolves active locale or English slug. Public queries use keyset cursor pagination on `(created_at, id)` (truncated to ms).
- Product content is Markdown stored on translation rows, limited to 100,000 chars, rendered server-side with `markdown-it` and raw HTML disabled; product metadata/locale content editing requires `products_update`; inline public product content edit uses content GET/PUT endpoints and saves only translation content.
- Categories require English translation/unique localized slugs, support linked products/reviews, archive hides publicly but preserves links; cannot delete while linked (`CATEGORIES_IN_USE`); public category page shows active products and published reviews.
- Reviews have `draft|published|archived`; only published are public; publishing requires complete English translation and `reviews_update`; updating published reviews must keep English; archiving requires `reviews_archive`; deleting requires `reviews_delete`; related products/categories must exist and have English fallback; public search escapes query and category filter uses slug.
- Product page latest-three review selection: direct product reviews newest first, then reviews linked to product category, deduped, with "view more" link.
- Media library accepts JPEG/PNG/WebP/GIF/AVIF, max 10 MB, dimensions max 12,000 px, extracts dimensions, stores R2 object key/metadata/audit users; allowed types from `shared/config/media.ts`. Media picker requires `media_read`; assigning media requires relevant update permission plus existing media row; uploads/deletes/edits gated by media permissions; `MEDIA_IN_USE` protects referenced media.
- Announcements: localized title/description/optional CTA label (shared optional CTA URL), audience `customers|staff|all`, snapshotted recipient count; sending creates one `announcement` notification per active recipient in a transaction; requires `announcements_read`/`announcements_create`.
- Notifications types registered in `shared/config/notifications.ts`: `claim.created`, `shop.order_created`, `shop.order_refunded`, `announcement`; text is localized in UI from type + structured `data`, no localized sentence stored. Inbox supports seen/unseen count and mark one/all.

### 4.4 Production, verification engine, and invalidation

- Batch number is staff-entered unique positive integer; label required; batch has active status. Only active batches accept items and only active products with English translation can be added.
- Adding item creates item + segments in one transaction; quantity split by `splitQuantityIntoSegments` max 50,000 units per segment; each segment stores key version, algorithm version (currently 1), unit quantity and a snapshot `code_quantity`. Total batch-item quantity bounded by validation (10,000,000).
- Item loyalty program requires integer `loyaltyPointsPerToken >= 1` when enabled; disabled stores 0; database check `items_loyalty_program_points_check`.
- Per-item redundancy is configured when adding a product to a batch, like loyalty: `redundancyEnabled` toggle and `redundancyPercentage` (integer 1..100 when enabled; disabled stores 0). Formula: `reserve = ceil(segmentQuantity * percentage / 100)` and `totalCodes = segmentQuantity + reserve`; disabled means `totalCodes = segmentQuantity`. Segment `code_quantity` stores the resulting snapshot; all export/verification/replacement logic uses the snapshot. Existing items/segments were backfilled as enabled at 10% so previously printed codes remain valid. Code-slot generation uses `code_quantity`; code exports still print only physical slots `1..quantity`.
- Items can be deleted only when batch active and no segment has verification, claim, or invalidation history (`ITEMS_HAS_RECORDS`/`ITEMS_BATCH_ARCHIVED`); deleting removes item and segments transactionally.
- Segment status false deactivates/invalidates all units in segment; existing claims/verifications/invalidations/assignments retained. Segment deactivation requires `tokens_revoke`; viewing requires `batches_read`.
- Verification: resolve segment, active status, code format, AES-FF1 decrypt via `@noble/ciphers` over six-character base-36 domain; per-segment HKDF-SHA256 key derived from versioned master secret binding key version, algorithm version, segment ID. Security code slots `1..codeQuantity`; quantity includes reserve allowance (`redundancyPercentage` 10% config; current code quantity computed by shared helper). Unknown/unassigned/out-of-range returns `invalid_security_code`; replaced/revoked returns `revoked_security_code` internally (public maps to default invalid message), inactive segment `invalidated_segment`, invalidated unit `invalidated_unit`.
- Reserve code assignments: slots `quantity+1..code_quantity` assigned explicitly; original slot maps to same unit until an active reserve assignment exists, then original code no longer authenticates; active reserve slot resolves to that unit; superseded assignments remain revoked history until deleted; unique slot and unique active `(segment_id, unit_number)`; replacement assigns next unused reserve slot from the current security code (single replacement or central bulk CSV). Insufficient reserves return `409 SEGMENTS_NO_RESERVE_CODES`; invalid/revoked/deactivated differentiated in admin API and file errors.
- Replacement deletion: assignments track `replaced_assignment_id` and optional `replacement_batch_id` (`code_replacement_batches` stores batch operation metadata). Deleting an active replacement (`DELETE /api/admin/segments/:segmentId/replacements/:assignmentId`) hard-deletes its assignment row and reactivates the previous assignment or original slot; deleting a replacement batch (`DELETE /api/admin/segments/:segmentId/replacement-batches/:batchId`) hard-deletes the batch and all of its assignments, restores previous/original codes, and leaves newer replacements untouched. Empty batches are removed automatically when their last assignment is deleted. There are no undo endpoints, undo bulk process types, or undo UI actions; replacement deletion requires `tokens_revoke`.
- Printer exports produce original QR/security slots only (never reserve codes); item export bundles all item segments; segment export one segment; requires `batches_generate_tokens`.
- Public verification records every non-rate-limited attempt in `verifications` (including failures; missing segment stored with null segment id / `invalid_segment`); success result includes claim status, scan count and scan dates; QR URL alone does not prove authenticity.
- Verification UI warnings: standard success up to 10 scans; `>10` warning "Original product, scanned many times..." with count; `>50` higher warning "Scanned excessively..." advising support before use/claim. Claiming does not stop later verifications; verification remains available after invalidation of segment? Inactive segment rejects; claimed units still verify and show claimed state.
- Claims: requires item loyalty enabled, valid active/non-invalidated code resolving to unit, unit not invalidated, no active claim on the unit (revoked claims do not block), phone valid Saudi and not belonging to staff account (`CLAIMS_PHONE_UNAVAILABLE` before OTP and inside transaction), active customer if existing. Claim OTP request/verify first; claim transaction locks segment, rechecks eligibility, creates provisional customer if needed, creates claim with snapshotted points, writes `product_verification_earning` credit ledger + updates balance when points > 0, writes `claim.created` notification; all-or-nothing rollback (including new customer).
- Invalidations: reasons `stolen`, `excessive_scans`, `suspected_counterfeit`, `manual`; `tokens_revoke` required; accepts printed security code (resolved server-side including active replacement) or legacy unit number; duplicates blocked; invalidated unit stops verifying/claiming; notes max 1,000; segment-wide deactivation separate action. Invalidations can be hard-deleted (detail action, bulk delete, or bulk create via CSV), which permanently removes the row and lets the unit verify/claim again.
- Claim revocation: active claims can be revoked with `verifications_revoke`; original claim row is retained with `status = revoked`, `revokedAt`, `revokedBy`, optional revocation reason. Revocation is rejected if points were already spent (`409 CLAIMS_INSUFFICIENT_POINTS`); otherwise it atomically marks the claim revoked, writes a `claim_revocation` debit contra ledger entry referencing the claim, deducts the points from balance, and creates a `claim.revoked` customer notification. Revoked units can be claimed again (new active claim; old revoked row remains). Claims page shows active/revoked status/filter/details; customer/admin transaction histories show the contra debit.
- Claim unrevocation: a revoked claim can be unrevoked with `verifications_revoke` (`POST /api/admin/claims/:id/unrevoke` or bulk `unrevoke_claim`). Unrevocation rejects an active claim (`409 CLAIMS_NOT_REVOKED`) and rejects when another active claim already exists for the same unit (`409 CLAIMS_ALREADY_CLAIMED`). It restores the original claim row to `status = active` with revocation fields cleared, restores the awarded points to the customer balance via an opposite-direction `claim_unrevocation` credit ledger entry referencing the claim, and creates a `claim.unrevoked` customer notification. No second claim row is created.
- Unified bulk CSV operations use one central `/api/admin/bulk` process, one shared UI component, and action-specific columnar templates (max 500 data rows or 100,000 chars). Row 1 is the column-name header. Values for single-value configuration columns (`processType`, `reason`, `notes`, `segmentId`) are read only from row 2 (the first data row). The `units` column is read from row 2 downward, one security code per unit row. Template row 2 is a localized explanation row covering every column in place (e.g. processType required/allowed processes, reason required/optional, notes optional, units required `x-x-x-x`, segmentId required segment UUID) that is meant to be deleted or replaced with configuration; quoted/comment lines beginning with `#` or `//` and blank lines are ignored by the parser. Header aliases such as `process-type`, `segment-id`/`resourceId`, and `units`/`unit`/`code`/`codes`/`item` are accepted; hyphens/spaces inside security codes and surrounding whitespace are normalized. Only the segment id needed for the operation is required: `segmentId` is the segment the units belong to. Process types:
  - `replace` — columns `processType,units,segmentId`: replaces each active code with the next reserve code; reports the replacement code. Nonexistent code returns `SEGMENTS_REPLACE_CODE_NOT_FOUND`. Replacements in one upload for a segment are grouped into one replacement batch operation.
  - `remove_replacement` — columns `processType,units,segmentId` (replacement codes): hard-deletes the active replacement assignment and restores the previous/original code; nonexistent/non-active replacement returns `SEGMENTS_REPLACEMENT_NOT_FOUND`.
  - `invalidate` — columns `processType,reason,notes,units,segmentId`: requires `reason` (`stolen|excessive_scans|suspected_counterfeit|manual`), optional `notes`.
  - `delete_invalidation` — columns `processType,units,segmentId`; hard-deletes the matching unit invalidation.
  - `revoke_claim` — columns `processType,reason,units,segmentId`, optional `reason`; revokes active claims and records contra points.
  - `unrevoke_claim` — columns `processType,units,segmentId`; reactivates a revoked claim, restores its points with an opposite credit transaction, and reports restored points.
    Each resource has its own list of downloadable action templates (segment: `replace`, `remove_replacement`; invalidations: `invalidate`, `delete_invalidation`; claims: `revoke_claim`, `unrevoke_claim`), generated centrally with localized column headers and a per-column row-2 explanation to replace with configuration; there is no combined all-actions template, no undo process type, and no separate batch-replacement UI/endpoint. Each result row reports line number, process type, input, status, resource id, output/restored code where applicable, points/affected/skipped counts, and localized error. Rows run independently with partial failure reporting; action-specific permissions are enforced (`tokens_revoke` for code/invalidation actions, `verifications_revoke` for claim revocation/unrevocation), and the endpoint requires at least one of those permissions.

### 4.5 Loyalty, shop, inventory, orders, and ledger

- User balance `available_points` is integer; earned points minus redeemed plus manual adjustments must match ledger sum.
- Ledger types: `product_verification_earning`, `shop_purchase`, `shop_refund`, `manual_adjustment`, `claim_revocation`, `claim_unrevocation`; directions `credit|debit`; typed nullable `shop_order_id`/`claim_id` with check preventing both set. Ledger visible to customer in `/account/transactions` and admins with `user_transactions_read`/adjustment permission.
- Manual adjustments (`loyalty_transactions_adjust`, `POST /api/admin/shop/transactions/adjust`): customer accounts only (`LOYALTY_CUSTOMER_REQUIRED`), positive integer points, description required, debit cannot exceed balance; transactional balance+ledger.
- Shop items: type `coupon|voucher|gift_card|physical_item|other`; status `active|inactive|discontinued`; price integer >=0; stock integer >=0 or `null` unlimited; translations require English fallback at least, localized name/description/redemption instructions; image media validated or legacy external image URL accepted; archive/delete guards, delete blocked when orders/inventory records exist (`SHOP_ITEMS_HAS_RECORDS`).
- Public shop shows active items with active-locale → English fallback; availability based on stock null or >0; `PUBLIC_SHOP_ITEMS_LIMIT = 200`.
- Redemption transaction (`POST /api/shop/items/:id/redeem`, customers only): locks item/customer, rejects staff (`AUTH_FORBIDDEN`) and non-active customers, enforces active item, tracked stock, sufficient points (`SHOP_INSUFFICIENT_POINTS`/`SHOP_OUT_OF_STOCK`/`SHOP_ITEM_UNAVAILABLE`), atomically decrements stock, deducts points, creates completed shop order, issues user inventory with random redemption code (`available`), writes `shop_purchase` debit ledger, creates `shop.order_created` notification, updates session user points.
- Customer inventory redemption (`POST /api/account/inventory/:id/redeem`): owner only; available status only; marks `redeemed` with timestamp; expiry/redemption code/inventory statuses `available|redeemed|expired|revoked`; expired cannot redeem.
- Refund (`POST /api/admin/shop/orders/:id/refund`, `shop_orders_refund`): locks order; pending/completed refundable (`SHOP_ORDERS_NOT_REFUNDABLE`), already refunded `SHOP_ORDERS_ALREADY_REFUNDED`; marks refunded, returns points, restocks tracked item +1, revokes order inventory, writes `shop_refund` credit ledger, creates `shop.order_refunded` notification; transaction atomic.
- Admin inventory update (`PUT /api/admin/shop/inventory/:id`, `user_inventory_update`) manages status/redemption code/expiry; admin stock page derives recent movements from completed/refunded orders (no separate stock ledger table).

### 4.6 Localization, accessibility, and UI baseline

- `shared/config/locales.ts` is the single locale source; supported messages live only in `localization/en.json` and `localization/ar.json` with identical key trees (currently equal parity). Locale switch uses `setLocale()` (Nuxt UI also localizes links; do not double-localize).
- Missing database translation falls back active locale → English with visible fallback indicator; database enums/identifiers/permission keys remain language-independent.
- Use Nuxt UI components, Lucide icons, semantic colors/design tokens, logical CSS classes, and responsive/bidirectional layouts. Provide loading/empty/success/error states in both languages.
- Lazy data loading/skeleton conventions and reduced-motion behavior are mandatory per §2.

---

## 5. Security and Reliability Rules

- Never query PostgreSQL or perform cryptographic work from client components; APIs/services handle all data and sensitive operations.
- Validate all request bodies/params/query with Zod; use stable error codes and localized frontend messages.
- Enforce authentication/permission/hierarchy checks server-side on every protected API; route middleware only controls UI/redirects.
- Rate limiting runs via `server/middleware/public-rate-limit.ts` for public APIs except `/api/admin/*`, `/api/notifications/*`, `/api/profile/*` (profile has dedicated limiter logic); verify route limits and per-identifier subjects are preserved.
- Use transactions for claims, point movements, shop redemption/refund, code replacement, segment deactivation, item deletion, category/review association updates, profile identifier change, and other multi-row invariants.
- Preserve historical rows (verifications, claims, invalidations, assignments, ledger, orders) instead of destructive replacement; use status/revocation fields.
- Never implement AES-FF1 manually; use the existing vetted crypto utility and versioned secret configuration.
- OTP challenges/logs must never expose codes in production responses; development-only logging is intentional.
- Keep all secrets server-side and out of `public` runtime config.

---

## 6. Working Rules for Future Agents

1. Read `AGENTS.md` and this file first; inspect existing code and `MEMORY.md`.
2. Treat this file as the source of truth. Only document/implement current behavior; do not resurrect unimplemented ideas from the removed `Architecture/` directory.
3. If implementing a feature changes routes, permissions, data constraints, business rules, or UI behavior, update this file in the same change.
4. Keep changes scoped; preserve established conventions and reuse components/composables/services.
5. Run formatting, lint, typecheck, and build; test both locales/directions and loading/error/empty states. Commit only when requested, using `pnpm commit`.
