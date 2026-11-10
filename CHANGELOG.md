# Changelog

All notable changes to this repository are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow
the Lúmina W release standard (`docs/release-standard.md` in
`@lumina-w/dev-standards`). Dates are `DD-MM-YYYY`.

## [Unreleased]

### Added

- 10-11-2026: contract synced to kairo-docs `dev` (provider signup, generic
  HTTP error codes) and the completion of a first Google sign-in with both
  consents (`/auth/google`).
- 10-11-2026: MVP module 13, closing: security review, Lighthouse pass,
  frontend architecture, roadmap and checkpoint updated.
- 10-11-2026: MVP module 11, weekly report (summary ring, coins and focus,
  one line per habit with its verdict, planned versus focus, start the next
  week; marked read when opened; 404 state) opened from the Today notice of
  its week, and the Archive (consolidated and manual habits with their
  streak, reactivate in Today, empty state).
- 10-11-2026: MVP module 10, dashboard: week, month and quarter with
  period navigation, kind and category filters in the URL, five KPIs with the
  delta against the previous period, completion by habit, category donut,
  weekly trend, planned versus logged, year heatmap, a table alternative per
  chart, loading skeleton, empty and offline states.
- 10-11-2026: MVP module 9, gamification: coin shop with the server coin
  values, streak freeze purchase (Idempotency-Key), manual freeze application
  to a missed period inside its window (R19) from the shop and from Today,
  coin activity, the global milestone queue (build, quit, consolidated) and
  the in-app notices in Settings with read and read all.
- 10-11-2026: MVP module 8, focus sessions: start with R15 checks,
  timestamp timer persisted across reloads, phase alerts, summary, manual
  log, history and the mini timer.
- 09-11-2026: MVP modules 7 and 12 (most of it), Google Calendar settings
  (connect, reauthorize, included calendars, sync, disconnect), broken
  calendar link notice (R14), Settings with preferences, notifications
  (permission, reminder toggles, device alerts), focus setups, CSV import,
  data export, two-step account deletion, active sessions, sync report with
  "keep mine", PWA install and sign out with the pending changes warning.
- 09-11-2026: MVP module 5, Today (summary, calendar blocks, habits to
  build and to quit, report banner, desktop aside with the week strip) with
  optimistic logging of every habit variant, the outbox and the sync engine
  (push, pull, conflicts, rejections, backoff, cursor reset), the sync sheet
  and the session expired modal.
- 09-11-2026: MVP module 4, categories (list, edit sheet, delete with
  reassignment) and habits (full create and edit form with live preview,
  reminders, calendar series link, stale update handling; habit detail with
  KPIs, 26-week heatmap, planned versus logged, history, archive and delete).
- 09-11-2026: MVP module 3, authentication (sign in, register with the
  policy and sensitive data consents, email verification with resend
  cooldown, recovery, reset, Google sign-in) on allauth headless, and the
  three-step onboarding with CSV import and the optional calendar
  connection.
- 09-11-2026: MVP module 2, component kit in atomic design (atoms,
  molecules, organisms, templates) from the design handoff, with Storybook
  stories per level and component tests with axe.
- 09-11-2026: MVP module 1, project base: Vite, React 19, TypeScript
  strict, Tailwind v4 theme from the design tokens (light, dark, system),
  self-hosted fonts, strict CSP, i18n (17 handoff namespaces), lazy routes
  with guards, app shell (header, bottom nav, rail, sidebar), typed API
  client from the contract, TanStack Query persisted to IndexedDB, MSW mocks
  from the contract examples, PWA manifest, icons and update prompt,
  Storybook, Vitest, Playwright with axe, CI and the bundle budget.

- 09-11-2026: branches `dev` and `stg`; shared flow callers of `lumina-w/agents`
  (byte-identical), `ci.yml` with gitleaks, Dependabot for GitHub Actions;
  shared git flow text recopied from `@lumina-w/dev-standards` 0.6.2.
- 09-11-2026: repository base files (`README.md`, `CLAUDE.md`, `AGENTS.md`,
  `CONTRIBUTING.md`, `SECURITY.md`, `LICENSE`, `.editorconfig`,
  `.gitignore`, `.commitlintrc.json`, `.github/`, `.claude/`) and frontend
  documentation (`docs/architecture.md`, `docs/offline.md`,
  `docs/COMPONENTS.md`, `docs/i18n.md`, `docs/pwa.md`, `docs/ROADMAP.md`,
  first checkpoint, ADR index). No application code.

### Changed

- 10-11-2026: faster first load: only the latin font subset, the common and
  errors strings in the entry bundle, each route loads its strings with its
  code, the session check and the local database start at bootstrap, Dexie
  in its own chunk, auth forms on zod/mini. Initial load 178.7 KB to
  154.3 KB gzip; Lighthouse mobile on the sign in screen 95 over HTTP/2.

### Fixed

- 10-11-2026: the Storybook build output (`storybook-static/`, 128 files)
  is no longer tracked; the auth schema test passwords are marked for
  gitleaks (false positives that failed the secret scan of the MVP PR).

- 10-11-2026: found against a local kairo-back `dev`: passwords need 12
  characters (SR-3); signup sends `accept_privacy_policy`; the allauth paths
  of the backend emails (`/account/...`) open the right screens; the import
  wizard returns to its first step after confirming; dashboard plurals and a
  one-week trend.
- 10-11-2026: no sideways scroll at 360 px (screen reader text inside the
  horizontal scroll areas escaped them), with an e2e check.

- 10-11-2026: the Today report banner opens the week of its notice and
  marks the notice read (it used to open the current week).
- 10-11-2026: ghost buttons keep AA contrast on hover (primary-soft text
  alias).
