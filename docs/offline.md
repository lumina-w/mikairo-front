# Offline layer

Last updated: 09-11-2026

Client side of the sync protocol in
`kairo-docs/docs/architecture/offline-sync.md` (rule R13). That document is
canonical; this one says how the PWA implements it. Nothing exists yet.

## Dexie schema (version 1)

| Table | Key | Indexes | Synced |
|---|---|---|---|
| `categories` | `client_id` | `id`, `name` | push and pull |
| `habits` | `client_id` | `id`, `status`, `category_id`, `sort_order` | push and pull |
| `habit_logs` | `client_id` | `id`, `[habit_id+local_date]`, `local_date`, `source` | push and pull |
| `focus_presets` | `client_id` | `id` | push and pull |
| `focus_sessions` | `client_id` | `id`, `habit_id`, `started_at`, `status` | push and pull |
| `habit_period_evaluations` | `id` | `[habit_id+period_start]` | pull only |
| `coin_transactions` | `id` | `created_at` | pull only |
| `streak_freezes` | `id` | `status` | pull only (purchase is a deferred action) |
| `milestones` | `id` | `habit_id`, `status` | pull only |
| `weekly_reports` | `week_start` | | pull only |
| `calendar_events` | `id` | `starts_at`, `series_id` | pull only |
| `outbox` | auto increment | `entity`, `client_id`, `status` | local |
| `deferred_actions` | auto increment | `kind`, `status` | local (streak freeze purchase, export request, milestone seen, notice read) |
| `sync_state` | `key` | | local (`cursor`, `last_push_at`, `device_id`, `owner_user_id`) |
| `sync_rejections` | auto increment | `entity`, `created_at` | local (sync report) |
| `api_cache` | `path` | | local (persisted REST reads) |

Every client-created row carries `client_id` (UUID v4 from
`crypto.randomUUID()`), `updated_at` (device clock, ISO string) and, after
the first push, the server `id` and `server_seq`. Schema changes are new Dexie
versions with an upgrade function; a version is never edited after release.

## Writing

```mermaid
flowchart LR
    Action[User action] --> Tx[Dexie transaction]
    Tx --> Row[write row with client_id, updated_at, local_date]
    Tx --> Ob[append outbox entry]
    Row --> Live[live queries re-render]
    Ob --> Trigger[schedule push]
```

- The row and its outbox entry are written in one Dexie transaction.
- Repeated edits of the same row while it is still pending collapse into one
  outbox entry (latest payload, latest `updated_at`).
- `local_date` is computed with the account timezone, not the device's (R1).

## Pushing and pulling

- Triggers: app open, `online` event, 2 s after a write while online, every 5
  minutes while open, before showing the weekly report.
- One runner at a time (a lock in `sync_state`); entries are sent in
  insertion order in batches of up to 500.
- Result handling: accepted rows overwrite the local row with the server
  version; `rejected` with `conflict_older` stores the server version locally
  and records the lost local version in `sync_rejections`; `validation`,
  `not_found` and `forbidden` remove the entry and record a readable
  rejection; `clock_skew` updates the local row's `updated_at`.
- Network failure stops the run and keeps the outbox; 5xx and 429 back off (5 s
  doubling to 10 min, 6 attempts per run); 401 pauses sync until the session
  is renewed.
- Pull runs after every successful push, from the stored cursor until
  `has_more` is false; a row with a pending outbox entry is not overwritten.
- After a sync that changed data, a `data-synced` event lets REST-based screens
  refetch.

## Deferred actions

Actions that the server must decide (buying a streak freeze needs the coin
balance; requesting an export) are queued in `deferred_actions` when offline,
shown as pending, and replayed in order with an `Idempotency-Key`. A refusal
lands in the sync report. CSV import and calendar connection are online only
and the UI says so.

## Sync report

A Settings screen lists `sync_rejections`: what was not applied, why, and,
for conflicts, both versions with a "keep mine" action that re-queues the
local version with a fresh `updated_at`.

## Account switch and logout

- `sync_state.owner_user_id` records whose data the database holds.
- Logout and signing in as another user wipe every table after a confirmation
  that names the number of unsynced changes; cancelling keeps the data and
  does not sign in.

## Rule mirror

`src/rules/` computes, from local rows only: period value, outcome (met,
fully achieved, partial, clean, relapse), current streak, at risk and the
week header. Tests use the shared fixtures of
`kairo-docs/docs/quality/testing-strategy.md` and are named after the rule
ids. Server evaluations (`habit_period_evaluations`) replace local results for
closed periods.

## Limits

- IndexedDB storage can be evicted by the browser under pressure; the app
  requests persistent storage (`navigator.storage.persist()`) after the first
  sign-in and shows a notice if it is denied.
- Tombstones older than 90 days are purged on the server; an outbox entry
  that deletes such a row is dropped on `not_found`.
