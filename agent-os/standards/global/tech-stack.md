# Tech Stack (fixed)

- **Framework:** Next.js App Router + TypeScript (`strict: true`) + Tailwind CSS v4 (`@theme inline` tokens in `src/app/globals.css`). Package manager: **npm**.
- **Backend:** Supabase only (Postgres + Auth + Storage + RLS + Edge Functions). No other backend, ORM or payment SDK.
- **Imports:** use the `@/*` alias (`src/*`). Components in `src/components/`, data access in `src/lib/supabase/`, copy in `src/lib/i18n/copy.ts`.
- **Client components:** pages that use state/effects start with `"use client"`; Supabase calls go through `src/lib/supabase/*.ts` helpers, never inline in JSX.
- **Next.js is a newer major version:** before writing Next.js code, read the relevant guide in `node_modules/next/dist/docs/` and heed deprecation notices (see AGENTS.md).
- **Commands:** `npm run dev`, `npm run build`, `npm run lint`, `npm test` (Playwright). `sync:images` runs automatically via `predev`/`prebuild`.
- **No new dependencies, schema changes or renames without naming them in the plan first.**
