# CLAUDE.md

Guidance for Claude Code when working in `kairo-front`, the React PWA of
Kairo by Lúmina W. `AGENTS.md` carries the same rules in a
generic form; the two never contradict each other. This file wins over
`~/.claude/CLAUDE.md` where they overlap.

## Status

Documentation phase: there is no application code yet. Until the owner opens
the build phase and delivers the visual design, the only valid changes here
are documentation and repository configuration.

## Read before acting

1. `kairo-docs/docs/VARIABLES.md` (the `APP_NAME` rule).
2. `kairo-docs/docs/product/mvp-scope.md`, `business-rules.md`, `glossary.md`.
3. `kairo-docs/docs/architecture/frontend-architecture.md`,
   `offline-sync.md`, `sessions-module.md`, `i18n.md`.
4. `kairo-docs/docs/api/openapi.yaml` for every call the change makes.
5. This repository's `docs/` and the latest checkpoint.

## Scope

- The PWA: routes, views, components, local database, outbox, service worker
  configuration, translations of the app.
- Never: server code, landing content, visual design decisions without a
  design source, product-wide documentation (that is `kairo-docs`).

## Rules

- **MVP only.** No Phase 2 work (server push, PDF, garden, AI chatbot, Google
  Fit, Microsoft Calendar, `.xlsx`, projects and tasks) and no placeholders
  for it.
- **English only** in code, comments, docs, commits and PRs. Every
  user-facing string is a translation key with `es` and `en` values.
- **Offline first.** Every view reads from Dexie; every write goes through the
  outbox with a `client_id` (UUID v4) and `updated_at`. A feature that needs
  the network says so in the UI and in its PR.
- **Timers from timestamps.** Never count time with `setInterval`; compute
  from `started_at` and the pause history.
- **Security first.** No token in JavaScript: the session is an `httpOnly`
  cookie; send the CSRF header on writes; no secrets in the bundle (only
  public `VITE_*` values); wipe IndexedDB on logout and account switch.
- **Rules mirror.** Client-side computations (period value, met, streak, at
  risk, week header) live in one pure module named after the rule ids, tested
  with the shared fixtures; the server result replaces them after sync.
- **The product name** comes from `VITE_APP_NAME`; never hardcode "Kairo".
- **No visual design invented here.** `docs/COMPONENTS.md` lists names and
  responsibilities only.
- **Conventional Commits** with a mandatory scope; no em dashes; dates
  `DD-MM-YYYY` in documentation.

## Commands (future, placeholders)

| What | Command |
|---|---|
| Dev server | `TBD` (`pnpm run dev`, Vite) |
| Build | `TBD` (`pnpm run build`, `tsc -b && vite build`) |
| Lint | `TBD` (`pnpm run lint`, ESLint) |
| Format check | `TBD` (`pnpm run format:check`, Prettier) |
| Typecheck | `TBD` (`pnpm run typecheck`) |
| Unit and component tests | `TBD` (`pnpm run test`, Vitest) |
| E2E | `TBD` (`pnpm run test:e2e`, Playwright) |
| Audit | `TBD` (`pnpm audit --audit-level=high`) |

The package manager is pnpm (decided on 09-11-2026); never npm or yarn.

They follow the shared CI workflow `shared-ci-vite-react.yml` once the
project exists.

## Working here

**Allowed without asking:** reading files, `git status`, `git log`,
`git diff`, `git branch -a`, and, once they exist, the commands above.

**Never do:** push to `dev`, `stg` or `main`; merge; commit `.env` or real
values; store a token in `localStorage` or `sessionStorage`; cache
authenticated API responses in the service worker; start Phase 2 work; copy
TerraCore code or content.

## Done criteria

Documentation phase: `kairo-docs/docs/quality/definition-of-done.md`
("For every change"). Build phase: the same document, "For application code".

## Git

### Shared git flow

<!-- shared-git-flow:start -->

@.claude/shared-git-flow.md

<!-- shared-git-flow:end -->

`.commitlintrc.json` extends `@lumina-w/dev-standards/commitlint` and the
shared flow callers of `lumina-w/agents` live in `.github/workflows/`,
byte-identical to the other Lúmina W repos. Local hooks: run
`bash <path to dev-standards>/setup.sh` once per clone. GitHub settings that
are still pending: `CONTRIBUTING.md`.
