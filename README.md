# kairo-front

Offline-first progressive web app of **Kairo**, the habit
tracking product by Lúmina W, for mobile and desktop.

Last updated: 09-11-2026

**Status: Documentation phase, no application code yet.** No Vite project,
component, route, style or service worker exists in this repository. The
documentation below describes what will be built, MVP only. The build
starts when the owner delivers the visual design.

## Role within Kairo

- The only client of the `kairo-back` API (`/api/v1/`, same origin).
- Works offline: reads from IndexedDB, writes through an outbox, syncs when
  the connection returns.
- Renders the Today, Week, Monthly calendar, Sessions, Dashboard, Archive and
  Settings views in Spanish and English.
- Runs the focus session timer from timestamps and fires local notifications
  for reminders and session transitions.

## Stack

| Layer | Choice | Decision |
|---|---|---|
| Build | Vite, TypeScript (strict), pnpm | ADR 0002 |
| UI | React, Tailwind | ADR 0002 |
| PWA | vite-plugin-pwa (Workbox) | ADR 0002, ADR 0003 |
| Local data | Dexie.js (IndexedDB) with an outbox of pending changes | ADR 0003 |
| Charts | Recharts; GitHub-style heatmap as an own component | ADR 0002 |
| i18n | react-i18next, `es` and `en` | ADR 0008 |
| Hosting | Static build served by the reverse proxy on the Hostinger VPS | ADR 0007 |

ADRs live in `kairo-docs/docs/adr/`.

## Documentation

Frontend-specific documents only. Everything product-wide is in
[`kairo-docs`](https://github.com/lumina-w/kairo-docs).

| Document | Content |
|---|---|
| [`docs/architecture.md`](docs/architecture.md) | Folder layout, routes, state layers, build variables, conventions |
| [`docs/offline.md`](docs/offline.md) | Dexie schema, outbox, sync client, conflicts, account switch |
| [`docs/COMPONENTS.md`](docs/COMPONENTS.md) | Functional component inventory per view (name and responsibility only) |
| [`docs/i18n.md`](docs/i18n.md) | Namespaces, keys, formatting |
| [`docs/pwa.md`](docs/pwa.md) | Manifest, service worker, caching, notifications, iOS limitations |
| [`docs/ROADMAP.md`](docs/ROADMAP.md) | Frontend part of the roadmap |
| [`docs/checkpoints/`](docs/checkpoints/) | Frontend part of each dated checkpoint |
| [`docs/adr/`](docs/adr/) | Index of the ADRs that affect this repository |

Product-wide values: `kairo-docs/docs/VARIABLES.md`.

## Working here

- Agents: [`CLAUDE.md`](CLAUDE.md) and [`AGENTS.md`](AGENTS.md).
- Contributing: [`CONTRIBUTING.md`](CONTRIBUTING.md).
- Vulnerability reports: [`SECURITY.md`](SECURITY.md).
- License: proprietary, all rights reserved ([`LICENSE`](LICENSE)).
