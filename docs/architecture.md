# Frontend architecture

Last updated: 09-11-2026

Repository view of the PWA architecture. The canonical document is
`kairo-docs/docs/architecture/frontend-architecture.md` (routes, state
layers, offline layer, service worker, caching); when the two disagree,
`kairo-docs` wins and this file is fixed. Nothing here exists yet.

## Planned folder layout

```
src/
  app/            # providers, router, guards, error boundary
  routes/         # one folder per view: today/, week/, calendar/, sessions/, dashboard/, archive/, settings/, habits/, categories/, auth/
  components/     # shared, view-agnostic components (see docs/COMPONENTS.md)
  db/             # Dexie schema, versions and migrations, table helpers
  sync/           # outbox, push and pull client, backoff, rejections
  rules/          # pure rule mirror: period value, outcome, streak, at risk, week header (named after R ids)
  sessions/       # timer computation from timestamps, notifications scheduling
  api/            # typed fetch client for /api/v1/ (CSRF header, problem details parsing)
  i18n/           # i18next setup; locales in public/locales/<lang>/<namespace>.json
  lib/            # small utilities (dates with timezone, ids, formatting)
  test/           # test setup, fake IndexedDB, fixtures loader
public/
  locales/es/, locales/en/
  icons/
```

## Routes

As in `kairo-docs/docs/architecture/frontend-architecture.md`: `/today`,
`/week`, `/calendar`, `/sessions`, `/dashboard`, `/archive`, `/habits/new`,
`/habits/:id`, `/categories`, `/settings/*` and the auth routes. Route strings
are stable English identifiers; screen titles are translated.

## State layers

1. Server cache for non-synced REST reads (profile, calendar list, import
   results), persisted to IndexedDB.
2. Dexie tables for synced entities, read with live queries (`docs/offline.md`).
3. UI state: component state plus a small store for the running session,
   online status, outbox count and dashboard filter.

## API client

- One `fetch` wrapper in `src/api/`: `credentials: 'include'`, JSON, the
  `X-CSRFToken` header on unsafe methods (token from `/api/v1/auth/csrf`,
  refreshed on a 403 CSRF failure), problem details parsed into a typed error
  with translated `title` and field `errors`.
- Types generated from or checked against
  `kairo-docs/docs/api/openapi.yaml`; no hand-written duplicate of a schema
  that the document defines.
- A 401 from a refresh of `/me` clears the session; network errors never do.

## Build variables

Public configuration only; every `VITE_*` value ends up in the bundle and is
visible to anyone.

| Variable | Description |
|---|---|
| `VITE_APP_NAME` | Product name shown in the UI; the single place to rename the product |
| `VITE_API_BASE_URL` | API base path, `/api/v1` on the same origin |
| `VITE_DEFAULT_LANGUAGE` | `es` or `en`, fallback before the user's preference is known |
| `VITE_SUPPORT_EMAIL` | Support mailbox shown in Settings and errors (`SUPPORT_EMAIL`) |
| `VITE_PRIVACY_POLICY_URL` | Link to the privacy policy on the landing |

No OAuth client id is needed in the bundle: Google sign-in and the calendar
connection start with a server call that returns the authorization URL.

## Conventions

- TypeScript strict; no `any` without a comment explaining why.
- Components in `PascalCase`, hooks `useX`, files in kebab-case.
- Data access only through `src/db/` and `src/api/`; components never call
  `fetch` or Dexie directly.
- Dates: never `new Date()` for "today"; use the timezone-aware helpers in
  `src/lib/` with the account timezone (R1).
- Numbers: decimal quantities as strings or fixed-point helpers, two
  decimals, never accumulated floats.
- Styling with Tailwind utilities; design tokens come from a design source
  that does not exist yet (open item); no visual decisions in this phase.
- Accessibility: keyboard reachable controls, labels, color never the only
  signal (heatmap and calendar include text or patterns).

## Not built here in the MVP

Web Push handler, PDF, garden, AI chatbot, `.xlsx` import, Microsoft Calendar,
Google Fit, projects and tasks. Listed only in `kairo-docs/docs/ROADMAP.md`.
