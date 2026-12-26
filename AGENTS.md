# Agent Guide

This file provides durable guidance for LLMs and coding agents working in this repository. Read it before making changes.

## Authoritative guide

**Read `FEATURE_MAP.md` before implementing or changing any feature or infrastructure.** It is the single project source of truth for the feature map, business logic, data constraints, permissions, routes, UI standards, and current implemented state. Do not rely only on this file, `MEMORY.md`, prior conversations, or assumptions.

The legacy `Architecture/` directory has been removed. Anything in old architecture notes that is not implemented in the current application is not product scope; do not resurrect planned/unimplemented ideas from it. The current application state is the baseline. If an implementation requires a business-rule, UI-behavior, route, permission, or data-model change, update `FEATURE_MAP.md` in the same change rather than creating a conflicting source of truth.

## Project overview

This is a counterfeit-protection, product-verification, and customer-loyalty platform. It includes production batches and segments, QR/security-code verification, claims and loyalty points, customer accounts, a rewards shop, editorial reviews, public product content, and an administrative dashboard.

The stack is:

- Nuxt 4, Vue, and TypeScript
- Nuxt UI and Tailwind CSS
- Lucide icons through Nuxt UI/Nuxt Icon
- Nuxt i18n
- PostgreSQL with Drizzle ORM and Drizzle Kit
- Zod for environment and server-input validation
- ESLint and Prettier
- Cloudflare R2 for later media storage

Use Node.js 22 and pnpm 10. Prefer Nuxt conventions and existing dependencies. Do not recreate the Nuxt application or replace its configuration without a clear reason.

## Essential commands

```bash
pnpm install
pnpm dev
pnpm lint
pnpm typecheck
pnpm build
pnpm format:check
pnpm format
```

The required pre-commit checks are `pnpm lint`, `pnpm typecheck`, and `pnpm build`. Run them after meaningful changes and resolve failures rather than bypassing rules.

For commits:

```bash
git add <files>
pnpm commit -- "Describe the change"
```

The custom commit script validates the message, runs the required checks in order, and stops on the first failure. It does not stage files automatically. Never use `--no-verify` or weaken checks to make a commit pass. Do not create a commit unless the user asks for one.

## Repository responsibilities

```text
app/                    Vue application, pages, components, layouts, and assets
shared/                 Code and configuration shared by client and server
shared/config/locales.ts Supported locales, directions, default, and fallback
localization/           English and Arabic UI messages and Vue I18n configuration
server/                 Nitro plugins, APIs, services, and server-only utilities
server/utils/env.ts     Centralized environment schema and validation
server/db/schema/       Drizzle schemas, organized by domain when implemented
server/db/index.ts      PostgreSQL/Drizzle connection management when implemented
scripts/                Development and maintenance scripts
FEATURE_MAP.md          Authoritative feature map, business logic, and UI standards
public/                 Static public assets
```

Create directories/files only when they contain real implementation; follow the existing repository layout.

## Implementation rules

### General

- Inspect existing files and preserve established conventions before editing.
- Keep changes scoped to the requested feature and avoid unnecessary abstractions or dependencies.
- Keep business logic in server services or composables as appropriate, not in presentational components.
- Treat all client input as untrusted and validate API input on the server with Zod.
- Return stable API error codes or structured errors; translate user-facing messages in the frontend.
- Keep internal identifiers, permission keys, enum values, and status values language-independent.
- Update documentation when architectural decisions or business rules change.

### Localization and direction

Localization is foundational, not a later enhancement.

- Put all predefined user-facing text in `localization/en.json` and `localization/ar.json`.
- Keep translation-key structures identical across locales.
- Do not hardcode headings, labels, validation messages, statuses, notifications, empty states, or errors in Vue components.
- Keep `shared/config/locales.ts` as the single source of truth for supported locales, default locale, fallback locale, language tags, and directions.
- English is the default and fallback locale. English uses the unprefixed route; Arabic currently uses `/ar`.
- Preserve locale during navigation and validate locale values supplied to server code.
- Ensure interfaces work in both LTR and RTL. Prefer CSS logical properties; the Nuxt UI ESLint integration enforces them.
- Use Vue I18n date, number, and currency formatting instead of locale-insensitive formatting.
- Test every user-facing feature in English and Arabic, including navigation, forms, validation, errors, dialogs, and responsive layouts.
- Use translation tables for localized database content. Do not duplicate parent entities or store translation JSON blobs.
- Follow the active-locale → English → explicit-missing-content fallback behavior described in `FEATURE_MAP.md`.
- Nuxt UI automatically localizes internal link targets. Do not pass an already-localized switch-locale URL back through a localizing `UButton`/`ULink`; use Nuxt i18n's `setLocale()` for the locale switcher.

### Environment and secrets

- Access application environment variables through `server/utils/env.ts`; do not scatter `process.env` access throughout the codebase.
- Add every new variable to the centralized Zod schema and add a safe example to `.env.example`.
- Preserve fail-fast validation during Nitro initialization in `server/plugins/env.ts`.
- Never commit `.env`, credentials, cryptographic master keys, or other secrets.
- Never expose database credentials, R2 credentials, API secrets, or cryptographic keys through public runtime configuration or client bundles.
- PostgreSQL access, cryptographic operations, and other sensitive work must remain server-side.

### Database

Follow the data model, business logic, and database requirements in `FEATURE_MAP.md`.

- Use PostgreSQL, Drizzle ORM, and Drizzle Kit migrations.
- Keep schemas under `server/db/schema/`, organized by domain.
- Keep connection management in `server/db/index.ts`.
- Use PostgreSQL-native types and enforce integrity and uniqueness at the database level.
- Use relational junction tables for many-to-many relationships.
- Use transactions for claims, points movements, replacement-code changes, and other operations that must succeed or fail together.
- Never query the database directly from Vue components or browser code.
- Put queries behind server services or API handlers.
- Preserve verification, claim, assignment, and loyalty history as required by `FEATURE_MAP.md`.
- If the model must change, update `FEATURE_MAP.md` before or alongside the schema implementation.

### UI and icons

- Use Nuxt UI as the primary component library and Lucide for icons.
- Do not introduce another component or icon library without a clear requirement.
- Reuse Nuxt UI form and validation integrations where appropriate.
- Use Nuxt UI semantic colors and shared design tokens rather than hardcoded palette classes.
- Keep administrative interfaces responsive and bidirectional.
- Follow the **UI Feature Standard** in `FEATURE_MAP.md` for every UI feature. This is mandatory:
  - Route data fetches use lazy fetching (`useLazyFetch`/`useLazyAsyncData`) with SSR prefetch preserved, skeletons while loading, and actionable empty/error/success states.
  - Loading states use `AppPageSkeleton`/`AppFormSkeleton` (or consistent `USkeleton` layouts), `aria-busy`, localized accessibility status, and pending placeholders/disabled states for dependent options.
  - Heavy/conditional UI components are lazily loaded with Nuxt `Lazy` components and `<Suspense>` fallback skeletons; keep layout-critical navigation/header components eager.
  - Interactions/animations use the shared CSS motion layer (`motion-rise`, `motion-stagger`, `motion-card`, `motion-image`, `motion-arrow`, `motion-icon`, `motion-pop`, page/layout transitions) and must be subtle, direction-aware, and fully disabled under `prefers-reduced-motion: reduce`.
  - Verify loading skeletons, loaded content, error/retry paths, both locales/RTL, mobile layout, lint/typecheck/build, and no runtime exceptions.

### Security and permissions

- Enforce permissions on the server for every protected operation. Hiding UI is not authorization.
- Keep the class/permission model consistent across database definitions, TypeScript types, predefined classes, and localized labels.
- Preserve the identity rules in `FEATURE_MAP.md`: contacts are registered/changed only through OTP-validated flows, no persisted email/phone verified flags exist, customer email is prohibited, and staff phone numbers are locked out of customer claims/loyalty.
- Never implement AES-FF1 manually. Follow the vetted-library, HKDF, key-version, and deterministic-code rules in `FEATURE_MAP.md` and `shared/config/verification.ts`.
- Never expose internal cryptographic details, code slots, or sensitive identifiers unnecessarily.

## Feature workflow

1. Read `FEATURE_MAP.md` first (including the UI Feature Standard for UI work).
2. Inspect the current implementation and `MEMORY.md` for project state; remember legacy `Architecture/` plans are obsolete and current implemented behavior is the baseline.
3. Confirm the relevant business rules, data relationships, permissions, routes, UI loading/error/empty states, and localization requirements.
4. Implement or update schemas and migrations when required.
5. Implement server services and API handlers with validation and authorization.
6. Implement frontend pages and reusable components with lazy loading, skeletons, accessible states, and motion interactions.
7. Add matching English and Arabic messages and verify RTL/LTR behavior.
8. Add or update focused tests when the project has an applicable test setup.
9. Run formatting, lint, typecheck, and production build.
10. Update `FEATURE_MAP.md` when behavior/rules/UI conventions change and update `MEMORY.md` after a meaningful milestone.
11. Commit only when requested, using the custom commit script.

## Definition of done

A change is complete when it satisfies `FEATURE_MAP.md`, keeps secrets and database work server-side, supports both locales and directions where applicable, handles loading/empty/success/error states (with skeletons, lazy loading, and reduced-motion-safe interactions for UI work), preserves required integrity rules, passes lint/typecheck/build, and leaves `FEATURE_MAP.md`, `MEMORY.md`, and localization accurate.
