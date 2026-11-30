# SkillSync – Copilot Instructions

## Project Overview
SkillSync is a **Next.js 16 App Router** application that lets users upload academic/professional documents, extract skills via AI, and track career goals. Stack: React 19, TypeScript (strict), Tailwind CSS 4, Supabase (auth + Postgres + storage), DeepSeek AI (via OpenAI-compatible SDK).

## Architecture

### Route Groups & Auth Flow
- `client/app/(dashboard)/` – protected pages (dashboard, documents, skills, goals, profile). The group layout (`client/app/(dashboard)/layout.tsx`) calls `requireAuth()` which redirects to `/auth/login` if unauthenticated.
- `client/app/auth/` – public auth pages (login, register, reset-password, update-password, check-email).
- `client/app/onboarding/` – post-registration step; users are routed here after OAuth callback if `onboarding_completed = false`.
- Auth callback at `client/app/auth/callback/route.ts` exchanges the code, checks `getUserGoal().onboardingCompleted`, and routes to `/dashboard` or `/onboarding`.

### Supabase Client Pattern
Three distinct clients – use the correct one for context:
| File | Use when |
|------|----------|
| `server/src/lib/supabase/server.ts` | Server Components, Route Handlers, Server Actions |
| `client/lib/supabase/client.ts` | Client Components (`"use client"`) – singleton pattern |
| `server/src/lib/supabase/proxy.ts` | Middleware only (`client/proxy.ts`) |

Session refresh runs in `client/proxy.ts` (the Next.js middleware equivalent); it also enforces redirect-to-login for protected path prefixes.

### Database Access Layer (`server/src/lib/db.ts`)
All Supabase queries go through typed wrapper functions in `server/src/lib/db.ts`. DB column names use `snake_case`; TypeScript types use `camelCase`. Every DB function uses an explicit mapping helper (e.g. `mapDocumentFromDb`, `mapSkillFromDb`). **Always add a mapping helper when introducing a new table.**

Core types: `Document`, `ExtractedSkill`, `UserGoal`.

### AI Integration (`server/src/lib/openai.ts`)
The project uses Google Gemini (Generative AI) via the `@google/generative-ai` client in `server/src/lib/openai.ts`.

- Env var: `GEMINI_API_KEY` (required)
- Optional override: `GEMINI_MODEL` (defaults to `gemini-2.0-flash`)

Gemini accepts media (PDFs, images) directly; the helper functions `generateText` and `generateTextFromMedia` are provided in `server/src/lib/openai.ts`.

Document lifecycle: upload → Supabase Storage (`coursework` bucket) → `documents` row (`PROCESSING`) → fire-and-forget `POST /api/documents/analyze` → row updated to `COMPLETED` or `FAILED` + skills inserted.

## Key Conventions

### Layout and aliases
- `client/` is the Next.js frontend. In client code `@/*` maps to `client/` and `@server/*` maps to `server/src/`.
- `server/` is the backend. API handlers live in `server/src/api/` (same folders as the URL) and each one is re-exported by a one-line `client/app/api/**/route.ts`, because Next.js only serves routes from its `app/` folder.
- Server code uses relative imports and never imports from `client/`.

### TypeScript Build
`typescript.ignoreBuildErrors: true` in `client/next.config.mjs` – builds succeed even with type errors. Fix type issues but don't rely on CI catching them.

### UI Components
- For page, navbar and section layout changes, follow the [project fullscreen layout rule](../CONTRIBUTING.md#fullscreen-layout).
- Primitives live in `client/components/ui/` (shadcn/ui pattern over Radix UI).
- Forms use **react-hook-form** + **zod** (`server/src/lib/validations.ts`). Password validation is shared between Zod schemas and a standalone `server/src/lib/password-validation.ts` used server-side in API routes.
- Icons: **lucide-react** only.

### Protected Route Check
```ts
// Server Component or layout
const user = await requireAuth() // redirects if unauthed; returns User
```
Never call `supabase.auth.getUser()` directly in page components – use `requireAuth()` or `getCurrentUser()` from `server/src/lib/supabase-auth.ts`.

## Developer Workflow

```bash
# client/ (installing here installs server/ too)
pnpm install
pnpm dev           # local dev server
pnpm build         # production build (TS errors do NOT block)
pnpm check         # lint, typecheck, tests and build for the client

# server/
pnpm check         # lint, typecheck and tests for the server
pnpm db:migrate    # apply SQL migrations
```

**CI minutes are limited (GitHub free plan).** Heavy checks run locally through `pnpm check` and the pre-push hook. GitHub Actions only runs the dependency audit and secret scan. Never add lint, typecheck, tests, builds or installs to the workflow.

**Package manager: pnpm** (`client/` and `server/` each have their own `pnpm-lock.yaml`). Use `pnpm add` not `npm install`.

## Environment Variables
Set these in `client/.env.local`. Next.js and the server scripts both read it.
```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
GEMINI_API_KEY          # Google Gemini API key (used by server/src/lib/openai.ts)
GEMINI_MODEL            # optional, defaults to gemini-2.0-flash
NEXT_PUBLIC_APP_URL     # used in upload route to self-call /api/documents/analyze
DATABASE_URL or SUPABASE_DB_URL  # required for running local migrations
```

## Database Schema
SQL migrations are in `server/database/` and a simple runner is provided at `server/scripts/run-migrations.mjs`.

Run locally with a Postgres connection string set in `DATABASE_URL` or `SUPABASE_DB_URL`:

```bash
cd server
pnpm db:migrate
```

RLS is enabled on all tables; policies enforce `auth.uid() = user_id`. New tables must follow the same RLS pattern.

Tables: `documents`, `extracted_skills`, `user_goals` (see `server/database/001_create_tables.sql`, `003_create_user_goals.sql`).
