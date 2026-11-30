# NaviPlayer Stage 4: Restore and validation

Data, Backup & Maintenance now includes **Restore NaviPlayer Backup** and **Validate Backup Without Restoring**. Both paths accept `naviplayer-backup` schema 1 and `naviplayer-custom-backup` schema 1. Legacy `naviplayer-custom-export` schema 1 can be inspected, but restore requires an explicit acknowledgment that no checksum table exists.

Validation reads `manifest.json`, checks format/schema compatibility, enforces a 64 MiB per-entry safety ceiling, verifies every declared SHA-256 checksum, reports warnings, and discovers restorable categories from both the manifest and archive entries. Validate-only performs no writes.

Restore modes are Merge, Replace Selected Categories, and, only for comprehensive full backups, Replace All Supported NaviPlayer Data. Selective backups never expose Replace All. Library inventory and diagnostic reports remain preview-only because browser files/handles and diagnostics are not active data to overwrite.

Before any write, NaviPlayer captures an in-memory rollback and persists it under a timestamped `pre-restore-*` snapshot plus `pre-restore-latest`. If application or verification fails, the prior state is reapplied. Successful writes are flushed to the authoritative persistence snapshot and checked again before success is reported.

## Conflict rules implemented

- Playlists match by stable ID. ID-less playlists match only when normalized name and content signature agree; names alone never merge unrelated playlists.
- Playlist merge unions track keys, unresolved paths, and remote streams while preserving incoming metadata.
- Likes merge by union or replace explicitly.
- Playback progress merge keeps the record with the newer available timestamp.
- History merge deduplicates by media identity and timestamp.
- Metadata, lyrics, captions, and preferences merge by key; incoming selected values win conflicts.
- Device-specific layout/window/source values are excluded by default from settings restoration.
- Queue restoration resolves stable keys against the connected library and silently omits unresolved runtime items while preserving the backup itself.

Artwork remains outside Stage 4 restoration until its storage/export policy is designed.
