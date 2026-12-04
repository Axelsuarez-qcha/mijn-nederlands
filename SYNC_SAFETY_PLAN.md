# Mijn Nederlands — safe synchronization review

Status: **NOT SAFE TO DEPLOY**. This branch is experimental. Do not merge until the scenarios below pass.

## Current implementation reviewed (2026-12-04)
- Main app data lives in browser localStorage under `mijn_nederlands_*` keys.
- `data-safety.js` saves local IndexedDB snapshots; full JSON export/import is separate.
- `drive-backup.js` in main provides append-only Drive backups while authorized, **not device synchronization**.
- This branch adds an event-based sync draft but it is not yet a safe merger.

## Blocking issues
1. The initial snapshots from different devices use time=0; last-writer tie-breaking can silently replace shared settings, and array items without IDs are represented as atomic values.
2. The `flatten()/inflate()` implementation mishandles object and array marker paths. It needs round-trip tests with actual fixtures before any data is applied.
3. The global feedback key is a plain string, but the code treats it as an object; this can change its type on restore.
4. Unknown `mijn_nederlands_*` keys are excluded from synchronization; avoid any destructive or partial restore.
5. The restore path removes keys absent from the computed remote snapshot; fail closed instead of deleting user data.
6. Initial sync publishes local changes before reading remote state, without requiring approval or comparing backups.
7. Auto-sync should never apply a remote state without a verified backup and user-visible conflict review. A failed Drive upload must halt application.
8. Retry of an already-uploaded pending event may duplicate event files. Use stable IDs and idempotent remote file handling.
9. OAuth token is short-lived and kept in memory; reopening the app is not guaranteed to sync automatically.
10. Timestamp arbitration alone does not ensure semantic merges for counters, study entries, live reschedules, dictionary edits and deletions.

## Required acceptance tests
- Full export of phone and desktop data before the first merge; validate both schemas.
- Two devices with distinct study entries and Live records: all IDs and minutes remain.
- Concurrent offline edits to different entries: both edits survive.
- Concurrent edits to the same entry: report conflict; never silently overwrite.
- Changed class schedule on one device and new class on the other: preserve both.
- Dictionary and phrase inbox additions from both devices: preserve all unique IDs.
- Missing property vs explicit deletion: no inadvertent deletion.
- Round-trip import/export of every known `mijn_nederlands_*` key, including text feedback.
- Interrupted upload/retry, expired authorization, no connection, unexpected remote JSON: never corrupt local state.
- Fresh install/new device: load only after explicit recovery approval, with a local snapshot.
- Reject empty or anomalously smaller histories unless user explicitly confirms an intentional deletion.
- Only publish once automated tests and real browser two-device tests pass.

## Deployment policy
Keep `main` unchanged. Stage code in this branch and open a draft PR for review. Do not auto-merge or trigger a production rollout. Existing backups must remain untouched.
