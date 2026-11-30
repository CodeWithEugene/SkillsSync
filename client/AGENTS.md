<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## SkillsSync UI

When building or revising a page, navbar or major section, follow the [fullscreen layout rule and viewport checks](../CONTRIBUTING.md#fullscreen-layout). Fullscreen is the default without a reminder from the user.

## Commands and CI

- `client/` and `server/` are separate pnpm projects. Run client commands in `client/` and server commands in `server/`. `pnpm install` in `client/` installs both.
- The server links `next`, `react` and `react-dom` to the client's copies. Keep it that way so the app has one Next.js instance.
- GitHub Actions minutes are limited (free plan). Heavy checks run locally with `pnpm check` in each folder, and the pre-push hook runs both. The workflow only runs the dependency audit and secret scan. Never add lint, typecheck, tests, builds or installs to `.github/workflows`.
