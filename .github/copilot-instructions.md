# SkillSync – Copilot Instructions

## Project Overview
SkillSync is a **Next.js 16 App Router** application that lets users upload academic/professional documents, extract skills via AI, and track career goals. Stack: React 19, TypeScript (strict), Tailwind CSS 4, Supabase (auth + Postgres + storage), DeepSeek AI (via OpenAI-compatible SDK).

## Architecture

### Route Groups & Auth Flow
- `app/(dashboard)/` – protected pages (dashboard, documents, skills, goals, profile). The group layout (`app/(dashboard)/layout.tsx`) calls `requireAuth()` which redirects to `/auth/login` if unauthenticated.
- `app/auth/` – public auth pages (login, register, reset-password, update-password, check-email).
- `app/onboarding/` – post-registration step; users are routed here after OAuth callback if `onboarding_completed = false`.
- Auth callback at `app/auth/callback/route.ts` exchanges the code, checks `getUserGoal().onboardingCompleted`, and routes to `/dashboard` or `/onboarding`.

### Supabase Client Pattern
Three distinct clients – use the correct one for context:
| File | Use when |
|------|----------|
| `lib/supabase/server.ts` | Server Components, Route Handlers, Server Actions |
| `lib/supabase/client.ts` | Client Components (`"use client"`) – singleton pattern |
| `lib/supabase/proxy.ts` | Middleware only (`proxy.ts` at root) |

Session refresh runs in `proxy.ts` (root middleware equivalent); it also enforces redirect-to-login for protected path prefixes.

### Database Access Layer (`lib/db.ts`)
All Supabase queries go through typed wrapper functions in `lib/db.ts`. DB column names use `snake_case`; TypeScript types use `camelCase`. Every DB function uses an explicit mapping helper (e.g. `mapDocumentFromDb`, `mapSkillFromDb`). **Always add a mapping helper when introducing a new table.**

Core types: `Document`, `ExtractedSkill`, `UserGoal`.

### AI Integration (`lib/openai.ts`)
The project uses Google Gemini (Generative AI) via the `@google/generative-ai` client in `lib/openai.ts`.

- Env var: `GEMINI_API_KEY` (required)
- Optional override: `GEMINI_MODEL` (defaults to `gemini-2.0-flash`)

Gemini accepts media (PDFs, images) directly; the helper functions `generateText` and `generateTextFromMedia` are provided in `lib/openai.ts`.

Document lifecycle: upload → Supabase Storage (`coursework` bucket) → `documents` row (`PROCESSING`) → fire-and-forget `POST /api/documents/analyze` → row updated to `COMPLETED` or `FAILED` + skills inserted.

## Key Conventions

### `@/` Alias
`@/*` maps to the workspace root. Use `@/lib/...`, `@/components/...`, `@/app/...` throughout – never relative `../../` imports.

### TypeScript Build
`typescript.ignoreBuildErrors: true` in `next.config.mjs` – builds succeed even with type errors. Fix type issues but don't rely on CI catching them.

### UI Components
- For page, navbar and section layout changes, follow the [project fullscreen layout rule](../CONTRIBUTING.md#fullscreen-layout).
- Primitives live in `components/ui/` (shadcn/ui pattern over Radix UI).
- Forms use **react-hook-form** + **zod** (`lib/validations.ts`). Password validation is shared between Zod schemas and a standalone `lib/password-validation.ts` used server-side in API routes.
- Icons: **lucide-react** only.

### Protected Route Check
```ts
// Server Component or layout
const user = await requireAuth() // redirects if unauthed; returns User
```
Never call `supabase.auth.getUser()` directly in page components – use `requireAuth()` or `getCurrentUser()` from `lib/supabase-auth.ts`.

## Developer Workflow

```bash
pnpm dev        # local dev server
pnpm build      # production build (TS errors do NOT block)
pnpm lint       # eslint
```

**Package manager: pnpm** (see `pnpm-lock.yaml`). Use `pnpm add` not `npm install`.

## Environment Variables
```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
GEMINI_API_KEY          # Google Gemini API key (used by lib/openai.ts)
GEMINI_MODEL            # optional, defaults to gemini-2.0-flash
NEXT_PUBLIC_APP_URL     # used in upload route to self-call /api/documents/analyze
DATABASE_URL or SUPABASE_DB_URL  # required for running local migrations
```

## Database Schema
SQL migration scripts are in `scripts/` and a simple runner is provided at `scripts/run-migrations.mjs`.

Run locally with a Postgres connection string set in `DATABASE_URL` or `SUPABASE_DB_URL`:

```bash
pnpm run db:migrate
```

RLS is enabled on all tables; policies enforce `auth.uid() = user_id`. New tables must follow the same RLS pattern.

Tables: `documents`, `extracted_skills`, `user_goals` (see `scripts/001_create_tables.sql`, `003_create_user_goals.sql`).
