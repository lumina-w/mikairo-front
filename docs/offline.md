# Offline layer

Last updated: 09-11-2026

Client side of the sync protocol in
`kairo-docs/docs/architecture/offline-sync.md` (rule R13), which is canonical.
Code: `src/shared/offline/`.

## Dexie schema (version 1, `db.ts`)

| Table | Key | Content |
|---|---|---|
| `categories`, `habits`, `reminders`, `focus_presets` | `id` | Pulled; edited online through REST |
| `habit_logs`, `focus_sessions` | `id` (client UUID) | Written on the device and pushed; also pulled |
| `period_results`, `milestones`, `notifications` | `id` | Pulled, server generated |
| `outbox` | `seq` (insertion order), unique `[entity+id]` | Pending `upsert` or `delete` operations |
| `sync_rejections` | `seq` | Conflicts and rejections for the sync report |
| `sync_state` | `key` | `cursor`, `device_id`, `owner_user_id`, `last_synced_at` |
| `query_cache` | `key` | Persisted TanStack Query cache (REST reads such as `/today`, `/week`, `/me`) |

## Writing (`outbox.ts`)

- A log or session row and its outbox entry are written in one Dexie
  transaction with a client UUID and `updated_at`; the UI patches the cached
  view at once and shows the "Sin sincronizar" pill.
- Repeated edits of a pending row collapse into one entry. Deleting a row the
  server never acknowledged drops it locally; otherwise a tombstone is queued.

## Sync engine (`sync-engine.ts`)

- Triggers: app open, `online`, 2 s after a write, every 5 minutes, and when
  the app becomes visible. One run at a time.
- Push: batches of up to 500 in insertion order with `Idempotency-Key` and
  the device id. Per item: `applied` and `duplicate` keep the server version;
  `conflict` keeps the server version (last write wins) and records the local
  one; `rejected` records the code (a `not_found` row is dropped).
- Pull: from the stored cursor until `has_more` is false; rows with a pending
  outbox entry wait for their push; `410 sync_cursor_expired` restarts without
  a cursor.
- Failures: a network failure keeps the outbox; `5xx` and `429` back off from
  5 s doubling to 10 min, 6 attempts per run; `401` pauses until sign-in.
- After a run, the aggregated views are refetched (not awaited) and the
  `kairo:data-synced` event fires.

## Account switch, logout and expiry

- `owner_user_id` records whose data the database holds; another account
  wipes every table before the first sync.
- Logout wipes the database and the query cache after a confirmation that
  names the unsynced changes.
- Session expiry clears the server cache and keeps the outbox for the same
  account, which syncs after signing in again.
