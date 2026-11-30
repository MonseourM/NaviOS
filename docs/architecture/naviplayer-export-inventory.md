# NaviPlayer Export Inventory

**Purpose:** Define what later export/backup stages can collect from the audited build. This document is an inventory, not a Stage 1 implementation.

## Collector-ready inventory

| Export category | Current source(s) | Portable representation | Required warnings / omissions | Read-only collection approach |
|---|---|---|---|---|
| Playlists | `state.playlists`; `ndlite-v8-playlists`; snapshot `user-state` | JSON manifest plus UTF-8 `.m3u8` files | Preserve duplicate names, order, unresolved imported paths, supported remote streams, and linked-file status | Prefer normalized runtime/state service; fall back to validated durable records |
| Playlist deletion metadata | `playlistPersistence` and snapshot | NaviPlayer JSON only | Tombstones are not portable playlist content but are required for faithful NaviPlayer backup/merge | Read revision, update time, and `deleted` object |
| Likes/favorites | `likedMedia`, `likedEntities`, snapshot | JSON arrays of stable keys/IDs | Keys may not resolve until a library source is reconnected | Snapshot sets without mutation |
| Progress/watch state | `watchState`, snapshot | JSON keyed by stable media key | High privacy; preserve timestamps; unknown record fields must survive round-trip | Chunk object entries if large |
| Listening history | `userData/listeningHistory`, snapshot | Ordered JSON/CSV optional | High privacy; capped runtime history may already be lossy beyond 5,000 entries | IndexedDB cursor/read, avoid unnecessary duplicate in-memory copies |
| Queue/session | in-memory `state.queue`, `queueIndex`; no confirmed durable source | Session JSON only if explicitly captured in a later custom export | Full backup cannot currently promise queue persistence; mark unavailable when not present | Runtime snapshot only, never silently claim durable backup coverage |
| Metadata overrides | `userData/metadataOverrides`, `userData/baseMetadata`, snapshot | JSON keyed by stable media key | Distinguish user override from scanned/base metadata | Read IndexedDB userData records in chunks/entries |
| Lyrics | `captionLyrics.lyrics` | JSON preserving content, synchronized timing, language/provider/source fields when present | Record shapes are permissive; preserve unknown fields | Read the lyrics branch without rewriting |
| Captions | `captionLyrics.captions`; sidecar associations in library records | Association JSON; include content only when stored | Never imply external `.vtt`/subtitle binaries are embedded | Separate associations from embedded content |
| Artwork/video thumbnails | IndexedDB `metadata`, base metadata, remote references | `artwork-index.json` plus optional stored blobs/data where present | Label embedded/cached/reference-only; remote references need network after restore | Iterate metadata store and classify by key/value shape; avoid loading all blobs at once |
| Library inventory | scanned library/state, stable keys, relative paths, unresolved records | JSON and optional CSV | No audio/video binaries; local paths are privacy-sensitive | Enumerate normalized media records and source descriptors |
| Library source | `handles/library-directory`, file-access status | Reconnect descriptor only | FileSystem handles cannot be made portable | Export handle name/type/permission status only, no false restorability promise |
| Linked playlist files | `handles/playlist-file:<id>` and playlist `linkedFile` data | Reconnect descriptor | External writable handle is device/browser-bound | Export playlist link metadata and mark reconnect-required |
| Preferences/layout | localStorage settings/layout and snapshot | JSON grouped into portable and device-specific sections | User may wish to exclude dimensions, source handles, and device layout | Collect logical settings with schema declaration |
| Diagnostics | `playbackIssues`, storage diagnostics, session errors | Human-readable report plus JSON | May expose paths, URLs, and error details; privacy label required | Generate fresh report read-only; session errors are ephemeral |
| Persistence snapshot | `persistence/user-state` | Internal rollback component, not a portable export by itself | Must be schema-tagged and validated; may duplicate category files | Read once as a recovery source; later backup should normalize categories |
| Runtime asset cache | Cache API `navios-navicomics10-playlistfix8-20261103` | Normally omitted | This is rebuildable app/runtime cache, not NaviPlayer user data | Report name/size only when diagnostics requested |

## Existing import/export surfaces

### Playlist import/export

`playlists.js` and `playlist-files.js` provide the established playlist pathway. The code imports M3U/M3U8 data, normalizes entries to stable track keys where possible, retains unresolved imported paths, serializes playlists, downloads/saves an individual playlist, and supports editable playlist files through the File System Access API. Stage 1 must reuse these semantics rather than independently rebuilding playlist interpretation in a UI handler.

### Existing broad data controls

The current application has storage diagnostics and persistence snapshot support, but no versioned comprehensive export format, checksummed backup archive, validate-only workflow, or transactional restore service. Existing snapshots are internal recovery state and must not be relabeled as a finished backup.

## Stable identifier rules observed

1. Media records use `stableMediaKey()` and migration helpers to normalize older keys.
2. Playlist records have IDs; deletion fallback identity can use legacy name/index when an ID is unavailable.
3. Video thumbnail cache entries use `video-thumb-v2|<mediaKey>|<size>|<modified>`.
4. Linked playlist handles use `playlist-file:<playlistId>`.
5. Directory source handle uses `library-directory`.
6. The comprehensive persistence snapshot uses `user-state`.

## Portability classes

- **Portable:** playlist structure, likes, history/progress records, metadata overrides, stored lyrics/caption records, preferences, reports.
- **Conditionally portable:** stable media keys, relative paths, unresolved paths, sidecar associations, artwork references. They require successful media/source matching.
- **Not directly portable:** File System Access handles, object URLs, live `File` objects, current media element state, HLS runtime objects, browser permissions, and runtime Cache API responses.
- **Excluded by policy:** original audio/video media binaries.

## Size and memory risks

The largest likely categories are the metadata store, generated/artwork thumbnail payloads, library inventory, lyrics/caption content, and listening history. Later exporters should iterate IndexedDB records and write archive entries incrementally or in bounded batches. Do not stringify the entire database, clone all artwork blobs, and build the final ZIP simultaneously in browser memory. Playlists and settings are usually smaller, but playlists with thousands of entries still require progress/error reporting.

## Restore prerequisites for later stages

A future restore service must validate format/schema first, create a rollback snapshot, resolve category conflicts, write through established persistence APIs, and re-read committed values. File handles must be excluded or converted to reconnect-required records. Playlist merge must be ID-first and must not merge unrelated playlists merely because names match.

## Known gaps to carry forward

- No durable queue/session writer was confirmed.
- Metadata/artwork records share a store and need record-shape classification.
- Lyrics/caption objects are flexible rather than formally schema-versioned.
- Snapshot schema is internal and lacks a declared external version/checksum manifest.
- Browser handle permissions and local paths cannot be restored automatically on another device.
- Cache API coverage is runtime-oriented and shared at NaviOS scope.

## Stage 1 guardrail

Stage 1 should implement only bulk playlist export and its reusable download/ZIP pipeline. It must not begin custom exports, full backup packaging, restore, or persistence migration. The audited persistence modules and existing playlist import/delete behavior should remain untouched unless a narrowly proven integration change is required.
