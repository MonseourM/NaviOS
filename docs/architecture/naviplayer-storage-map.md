# NaviPlayer Storage Map

**Audit stage:** Stage 0 only  
**Audited build:** user-supplied NaviOS archive, 2026-11-21  
**Runtime code changed:** No  
**Primary implementation:** `public/apps/naviplayer/js/storage.js` (`ndlite-v8-`, IndexedDB schema v4)

## Architecture summary

NaviPlayer uses four persistence layers. `localStorage` holds compact settings and fast mirrors; IndexedDB database `ndlite-v8-data` is authoritative for large/user data, metadata caches, File System Access handles, and complete persistence snapshots; the Cache API is owned by the NaviOS service worker; and native File System Access handles reconnect folders or writable playlist files. In-memory queue and several session fields are not durable.

`saveSetting()` writes `ndlite-v8-<key>` and, when serialized content is below 250,000 characters, a second mirror at `ndlite-v8-backup-<key>`. `loadSetting()` restores from that mirror if the primary is absent, and can discover older prefix variants by suffix. This is fallback mirroring, not a versioned backup.

## Storage locations

### localStorage

| Logical key | Physical key | Contents | Notes |
|---|---|---|---|
| settings | `ndlite-v8-settings` and optional backup mirror | User preferences, audio, playback, appearance, layout, remembering behavior | Compact form when remember-setting is enabled |
| playlists | `ndlite-v8-playlists` and mirror | Normalized playlist records and ordered `trackKeys` | Fast mirror; snapshot is stronger authority for deletion recovery |
| playlistPersistence | `ndlite-v8-playlistPersistence` and mirror | `revision`, `updatedAt`, and `deleted` tombstones | Tombstones prevent deleted playlists from being resurrected |
| likedMedia | `ndlite-v8-likedMedia` and mirror | Stable media-key set serialized as an array | User preference |
| likedEntities | `ndlite-v8-likedEntities` and mirror | Liked artist/album/etc. entity identifiers | User preference |
| watchState | `ndlite-v8-watchState` and mirror | Per-media progress/watch records | Migrated keys use `stableMediaKey()` |
| playbackIssues | `ndlite-v8-playbackIssues` and mirror | Playback diagnostics/issues | Potentially device/path sensitive |
| pinnedCollections | `ndlite-v8-pinnedCollections` and mirror | Pinned collection IDs | User preference |
| collectionViewMode | `ndlite-v8-collectionViewMode` and mirror | Legacy/current collection display mode | Compatibility path |
| libraryLayout | `ndlite-v8-libraryLayout` and mirror | Row/icon layout, sizing, metadata/action display | Device/layout sensitive |
| legacy large-data keys | same prefix for `metadataOverrides`, `baseMetadata`, `captionLyrics`, `listeningHistory` | Pre-migration copies | Current code migrates them to IndexedDB and removes the primary localStorage value after verification |

Every eligible primary key may have `ndlite-v8-backup-<key>`. `legacyCandidates()` will also consider any historical localStorage key ending in `-<logicalKey>`. Those wildcard legacy paths are intentionally not deleted in Stage 0.

### IndexedDB

Database: **`ndlite-v8-data`**  
Schema version: **4**  
Stores have out-of-line keys and no declared indexes.

| Store | Known keys / key patterns | Value role |
|---|---|---|
| `metadata` | stable media key; `video-thumb-v2|<mediaKey>|<size>|<modified>` | Extracted media metadata, artwork-related values, and generated video thumbnail data URLs/cache values |
| `handles` | `library-directory`; `playlist-file:<playlistId>` | Persisted `FileSystemDirectoryHandle` and writable playlist `FileSystemFileHandle` records |
| `persistence` | `user-state` | Complete persistence snapshot containing playlists, tombstones, likes, progress, metadata overrides, captions/lyrics, history, settings, and related durable state |
| `userData` | `metadataOverrides`, `baseMetadata`, `captionLyrics`, `listeningHistory`, `wallpaper` | Large user records moved out of localStorage; `settings` is read as a compatibility path |

Writes are individual IndexedDB read/write transactions. There is no multi-store transaction coordinating a complete restore in the audited build.

### Cache API / service worker

The current service-worker cache constant is **`navios-navicomics10-playlistfix8-20261103`**. On activation, `public/sw.js` deletes other cache names beginning with `navios-`. Navigation requests use network-first with cached fallback; same-origin static GET assets use cache-first with background/network fill. Cross-origin requests and range requests are not cached by this service worker. This cache is shared NaviOS runtime infrastructure, not a NaviPlayer data backup, and cached responses should not be exported as user records.

### File System Access API

| Handle key | Handle type | Purpose | Portability |
|---|---|---|---|
| `library-directory` | `FileSystemDirectoryHandle` | Reconnect and rescan the selected local media folder | Not portable across browsers/devices; requires permission or reconnection |
| `playlist-file:<playlistId>` | `FileSystemFileHandle` | Save/reconnect a playlist linked to an external `.m3u`/`.m3u8` file | Not portable; export metadata only, never assume the handle can be restored |

The runtime stores source/path records and uses stable media keys to reconnect files. Directory and file handles themselves are structured-clone browser objects and must be excluded or represented as reconnect-required descriptors in portable exports.

## Category inventory

| Category | Storage location | Stable identifier | Portability | Estimated size behavior | Restore strategy | Privacy sensitivity |
|---|---|---|---|---|---|---|
| Playlists | localStorage mirrors plus `persistence/user-state`; linked handles in `handles` | Playlist `id`; fallback identity combines legacy name/index | High for names/order/entries; handles are non-portable | Small to large; proportional to playlist and entry count | ID-first merge; preserve order, duplicate names, unresolved paths, and remote URLs | Medium: names and listening organization |
| Playlist tombstones | `ndlite-v8-playlistPersistence`; snapshot | Calculated playlist identity | NaviPlayer-specific | Small | Restore with revision/timestamp; do not resurrect deleted IDs | Low/medium |
| Likes/favorites | localStorage and snapshot | Stable media key or entity ID | High when source media can be matched | Small/medium | Safe union for merge; replace only explicitly | Medium |
| Playback progress | `watchState` localStorage and snapshot | Stable media key | Medium/high | Small/medium | Newest timestamp wins | High: viewing/listening habits |
| Listening history | `userData/listeningHistory` and snapshot | Entry/media key plus time | High as records; media resolution may vary | Capped at 5,000 entries | Append/dedupe by identity and timestamp; preserve ordering | High |
| Queue/session | Queue is in memory; session restore derives from durable state/settings | Media key and queue index when present | Low in audited build because queue is not persistently written | Small | Report unavailable unless a durable source is added later; do not invent data | Medium |
| Metadata edits | `userData/metadataOverrides`, `userData/baseMetadata`, snapshot | Stable media key | High if media can be rematched | Potentially large | Merge by media key with explicit conflict policy | Medium |
| Lyrics | `userData/captionLyrics.lyrics`, snapshot | Stable media key | High when content is stored | Medium/large | Restore stored content/timing/provider fields; preserve unknown fields | Medium |
| Captions/subtitles | `userData/captionLyrics.captions`, snapshot; filesystem sidecar relationships during scan | Stable media key and sidecar association | Associations portable; external sidecar content only if actually embedded | Medium | Restore associations; do not claim sidecar files are embedded | Medium |
| Artwork/thumbnails | `metadata` store, metadata/base metadata, remote URLs, generated video thumbnail keys | Stable media key / thumbnail composite key | Mixed | Potentially largest cache category | Separate embedded/cached data from remote references; best-effort cache restore | Low/medium; remote URLs may disclose sources |
| Library sources | `handles/library-directory`, scanned in-memory library, snapshot/path metadata | Relative path + filename fallback + stable media key | Records portable; handle not portable | Potentially large inventory | Import records then require reconnect; never include media binaries | Medium/high: local paths |
| Preferences/layout | localStorage settings/layout keys and snapshot | Logical setting key | High except device-specific dimensions and handles | Small | Selective restore with device-layout exclusions | Low |
| Playback issues/diagnostics | localStorage and sessionStorage `navios-diagnostic-app-errors` | Event time/type/message | Medium | Small; diagnostics capped in session to 25 entries | Optional diagnostic import only; not normal restore data | High: paths/errors may expose environment |
| Persistence snapshot | IndexedDB `persistence/user-state` | `user-state` | NaviPlayer-specific | Potentially large | Use only as rollback/recovery source after schema validation | High |
| Runtime asset cache | Cache API | Request URL | Not user-data portable | Variable | Rebuild from network/runtime; do not restore as user backup | Low |

## Recovery and rollback behavior

`writePersistenceSnapshot('user-state', ...)` is scheduled after many state changes. Playlist deletion explicitly writes the snapshot before updating localStorage mirrors, and tombstones are recorded. Large localStorage records are migrated by writing IndexedDB, reading back for equality verification, then pruning the old primary key. These are useful recovery controls, but the audited build has no general pre-restore rollback archive, no checksum manifest, and no cross-store atomic restore transaction. Those belong to later stages, not Stage 0.

## Orphaned, duplicate, obsolete, or ambiguous paths

1. **Duplicate mirrors:** primary and `backup-` localStorage keys intentionally duplicate compact values. They are recovery mirrors, not garbage.
2. **Legacy suffix candidates:** any older prefix ending with `-<logicalKey>` may be loaded. Exact historical names are not enumerated in code; deletion would be unsafe.
3. **Migrated localStorage copies:** `metadataOverrides`, `baseMetadata`, `captionLyrics`, and `listeningHistory` can exist under old/local keys until verified migration. Treat as compatibility data.
4. **Metadata store mixing:** extracted metadata, artwork-related values, and video thumbnails share one store without a formal record discriminator/index. Export collectors must classify by key/value shape.
5. **Queue/session gap:** queue, queue index, browse history, current selection, sleep timer, and similar session state are in memory and lack a confirmed durable writer.
6. **Cache churn:** older `navios-*` Cache API caches are deleted on service-worker activation. They are obsolete runtime caches, not user records.
7. **Handle portability:** stored handles may remain after sources or linked playlists disappear. They require permission checks and user reconnection, not blind restore.
8. **Unknown historical keys:** Stage 0 deliberately leaves unknown localStorage and IndexedDB entries untouched.

## Stage 0 boundary

No persistence path was removed or rewritten. No export, ZIP, backup, validation, or restore feature was implemented. Stage 1 must begin from this map and add collectors without changing current read/write behavior.
