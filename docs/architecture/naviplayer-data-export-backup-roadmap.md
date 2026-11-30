# NaviPlayer Data Export, Backup, Restore, and Archive Organisation Plan

**Document purpose:** Attach this file to future NaviPlayer development messages to preserve scope, sequencing, architectural decisions, and regression requirements.

**Project:** NaviPlayer inside NaviOS  
**Status:** Planning baseline  
**Implementation approach:** Incremental, backward-compatible stages. Preserve working behavior and avoid broad rewrites.

---

## 1. Primary outcome

Turn NaviPlayer's limited Data & Maintenance controls into a useful, dependable **Data, Backup & Maintenance** system. A user should be able to export every playlist at once, selectively export other stored data such as lyrics and playback progress, create a restorable full backup, and receive an accurate report of what was included or skipped.

This project must also clean up non-runtime material inside the NaviOS archive. Update notes, test records, temporary repair documents, obsolete scripts, and historical diagnostics should be deliberately organized instead of accumulating beside application code. **DO NOT**, however, move or delete anything you are unsure of. NaviOS is **fragile**, so only documents and items that serve to record data, not any purpose outside of that, should be moved. If you are unsure, verify with the user.

---

## 2. Non-negotiable engineering rules

1. **Do not break existing working features.** Preserve playlist import, individual playlist deletion, Clear All Playlists, local-path matching, unresolved playlist entries, playback, scanning, metadata, captions, and service-worker behavior.
2. **Inspect the current archive before editing.** Never apply a patch to an assumed older build. The newest user-supplied NaviOS archive is authoritative.
3. **Work in stages.** Complete, test, and package one stage before beginning the next.
4. **Keep browser memory limits in mind.** NaviPlayer runs in a browser-oriented environment. Do not load an entire media library, artwork cache, or giant backup into memory unnecessarily.
5. **Do not include media files in ordinary backups.** Export records, relationships, paths, metadata, and caches. Actual audio/video inclusion requires a separate explicitly designed feature.
6. **Use versioned formats.** Every comprehensive export must declare its format name and schema version.
7. **Design restore alongside backup.** A “full backup” is not complete until the format can be validated and restored.
8. **Report partial success honestly.** Never announce a successful export if records were silently omitted.
9. **Use NaviPlayer UI components.** Prefer integrated modals, progress surfaces, and status messages over browser `prompt`, `alert`, and `confirm` dialogs when practical.
10. **Preserve user data during failure.** Export operations must be read-only. Restore operations must create a rollback point before destructive replacement.

---

## 3. Terminology

### Portable export
Data intended for other applications, such as UTF-8 `.m3u8` playlists and human-readable JSON or CSV reports.

### NaviPlayer backup
A versioned archive designed to preserve NaviPlayer-specific data and relationships for later restoration.

### Cache export
A copy of recoverable cached resources or cached records, such as lyrics, caption associations, artwork references, and retrieval metadata. Cache export must distinguish embedded data from references to browser-managed resources.

### Full backup
A comprehensive NaviPlayer backup containing all supported categories, a manifest, validation information, and a restoration pathway. It does not include the original media files unless explicitly requested in a future feature.

---

## 4. Target Data & Maintenance interface

Rename the section to **Data, Backup & Maintenance** and divide it into visibly separate areas.

### A. Quick exports

- **Export current playlist**
- **Export all playlists**
- **Export library inventory**
- **Export diagnostics report**

### B. Backup and transfer

- **Create custom export**
- **Create full NaviPlayer backup**
- **Restore NaviPlayer backup**
- **Validate backup without restoring**

### C. Maintenance

- Rescan or reconnect library sources
- Rebuild indexes
- Clear selected cache categories
- Clear all playlists
- Reset selected data categories
- Reset NaviPlayer

Destructive controls must be visually separated from export and backup controls. Button copy must state the affected category and must not imply that media files will be removed unless media files truly are affected.

---

## 5. Stage 0: storage and archive audit

Before implementing exports, inspect the current NaviOS archive and produce a storage map.

### Required audit targets

- `localStorage` keys
- IndexedDB databases, object stores, keys, and schema versions
- Cache API cache names and request/response patterns
- File System Access API handles or source records
- Playlist storage and tombstones
- Likes and favorites
- Playback position and history
- Queue and session state
- Metadata edits and overrides
- Lyrics records and synchronized lyric timestamps
- Subtitle and caption associations
- Artwork data, cached blobs, and remote references
- App preferences and layout settings
- Existing export/import functions
- Existing persistence snapshots and rollback behavior

### Stage 0 deliverables

- `docs/architecture/naviplayer-storage-map.md`
- `docs/architecture/naviplayer-export-inventory.md`
- A category table identifying each record's storage location, stable identifier, portability, estimated size, restore strategy, and privacy sensitivity
- A list of orphaned, duplicate, or obsolete persistence paths

No storage path should be deleted during Stage 0.

---

## 6. Stage 1: bulk playlist export

This is the first implementation stage because it solves the immediate user problem while establishing the reusable ZIP and download pipeline.

### User-facing behavior

**Export all playlists** generates one ZIP containing:

```text
NaviPlayer Playlists YYYY-MM-DD.zip
├── playlists/
│   ├── Playlist Name.m3u8
│   ├── Another Playlist.m3u8
│   └── ...
├── playlists-manifest.json
└── export-report.txt
```

### Playlist requirements

- UTF-8 `.m3u8`, preferably with a UTF-8 BOM only if compatibility testing proves it necessary
- Correct `#EXTM3U` header
- `#EXTINF` display names
- Relative local paths when available
- Preserve unresolved imported paths
- Preserve supported remote stream entries
- Sanitize only filename-invalid characters in exported filenames
- Resolve duplicate sanitized names predictably, for example `Favorites (2).m3u8`
- Do not silently collapse two distinct playlists with identical names
- Preserve playlist order

### Manifest fields

- export format and schema version
- export timestamp
- NaviPlayer/NaviOS build identifier
- playlist ID
- playlist name
- original name before filename sanitation
- tags
- item count
- local track keys
- relative paths
- unresolved paths
- remote streams
- playlist-specific playback settings
- per-playlist warnings

### Stage 1 tests

- zero playlists
- one empty playlist
- many playlists
- duplicate playlist names
- Unicode, emoji, smart punctuation, and decomposed macOS filenames
- invalid filename characters
- unresolved local paths
- duplicate entries
- remote streams
- playlists with thousands of entries
- export cancellation or download failure
- resulting ZIP integrity
- every exported `.m3u8` can be reimported without losing resolvable entries

---

## 7. Stage 2: custom selective export

Add an integrated **Create custom export** modal.

### Selectable categories

- Playlists
- Likes and favorites
- Queue and session state
- Playback history
- Playback progress
- Custom metadata and overrides
- Lyrics cache
- Caption/subtitle associations
- Artwork cache or artwork references
- Library sources and unresolved paths
- NaviPlayer preferences
- Diagnostics and storage summary

### Modal requirements

- item count for every category
- approximate size where measurable
- explanation of portability
- privacy label for history or usage records
- disabled state with explanation when a category is unavailable
- Select all and Select none
- Include human-readable report
- Include portable playlist files
- Export button with progress and cancellation

### Output structure

```text
NaviPlayer Custom Export YYYY-MM-DD.zip
├── manifest.json
├── playlists/
├── playback/
├── library/
├── caches/
├── settings/
└── reports/
```

The exporter must stream or process records in chunks where possible. Avoid constructing one enormous uncompressed object in memory.

---

## 8. Stage 3: versioned full backup

Introduce a NaviPlayer-specific, versioned backup format.

### Suggested archive name

`NaviPlayer Backup YYYY-MM-DD HH-mm.navibackup.zip`

The custom extension is optional. The file remains a standards-compliant ZIP.

### Required manifest

```json
{
  "format": "naviplayer-backup",
  "schemaVersion": 1,
  "createdAt": "ISO-8601 timestamp",
  "appVersion": "current build identifier",
  "categories": [],
  "counts": {},
  "checksums": {},
  "warnings": []
}
```

### Suggested internal structure

```text
manifest.json
playlists.json
playlists/*.m3u8
library/metadata.json
library/sources.json
library/unresolved-paths.json
playback/progress.json
playback/history.json
playback/likes.json
playback/queue.json
caches/lyrics.json
caches/captions.json
caches/artwork-index.json
settings/preferences.json
reports/export-report.json
```

### Backup requirements

- deterministic category structure
- validation before download
- per-category counts
- checksums for stored files
- warnings for unreadable or skipped records
- no mutation of active data
- no media binaries by default
- graceful behavior when one cache category cannot be read

---

## 9. Stage 4: restore and validation

A full-backup feature must have a matching restore flow.

### Restore modes

1. **Validate only**: inspect format, schema, checksums, counts, and compatibility without changing data.
2. **Merge**: combine records with current data.
3. **Replace selected categories**: replace only chosen categories.
4. **Replace all NaviPlayer data**: destructive full restoration after explicit confirmation.

### Conflict rules

- Match playlists by stable ID first.
- If no stable ID exists, compare normalized name and content signature.
- Do not merge unrelated playlists solely because names match.
- For playback progress, prefer the record with the newer update timestamp.
- For likes, use a safe union unless the user explicitly replaces the category.
- Preserve unresolved paths rather than dropping them.
- Metadata conflicts must follow documented rules or be surfaced for review.
- Settings restoration should allow exclusion of device-specific layout or source handles.

### Safety requirements

- Automatically create a rollback snapshot before Merge or Replace.
- Validate the complete archive before destructive changes.
- Apply restoration through a staged transaction when storage APIs permit it.
- If restoration fails, roll back and report the exact failed category.
- Do not claim success until required writes have been re-read and verified.

---

## 10. Export service architecture

Create a centralized service instead of embedding export logic across UI handlers.

### Suggested modules

- `js/data-export/export-service.js`
- `js/data-export/export-collectors.js`
- `js/data-export/export-schema.js`
- `js/data-export/playlist-export.js`
- `js/data-export/backup-validator.js`
- `js/data-export/restore-service.js`
- `js/data-export/export-ui.js`

Adapt paths to the current architecture rather than forcing this exact directory layout if NaviPlayer has an established module convention.

### Responsibilities

**Export service**
- gather normalized snapshots
- coordinate progress
- create ZIP contents
- sanitize filenames
- create reports
- trigger download

**Collectors**
- read individual storage categories
- translate records into a versioned neutral representation
- report counts and warnings

**Schema module**
- define supported schema versions
- validate required fields
- migrate older structures

**Restore service**
- validate
- preview changes
- make rollback snapshot
- merge or replace
- verify committed state

The UI must call service APIs. The UI must not independently scrape arbitrary `localStorage`, IndexedDB, or Cache API entries.

---

## 11. Lyrics, captions, and artwork policy

### Lyrics

Preserve:
- media stable key
- relative path and filename fallback
- plain or synchronized lyric content
- timing data
- language
- source URL or provider name when stored
- retrieval timestamp
- last-modified timestamp

### Captions

Preserve associations and cached caption content only where NaviPlayer actually stores that content. Do not imply that sidecar `.vtt` files were embedded if NaviPlayer stores only their relationship to media.

### Artwork

Separate three situations:
- embedded or locally stored artwork blob
- cached remote artwork blob
- remote artwork URL/reference only

The report must make clear which artwork can be restored offline and which will require retrieval.

---

## 12. Progress, cancellation, and reporting

Large exports need a visible integrated progress surface.

### Suggested phases

- Inspecting storage
- Collecting playlists
- Collecting library records
- Collecting playback data
- Collecting caches
- Writing archive
- Validating archive
- Preparing download

### Completion report example

```text
Backup complete.

18 playlists exported
742 lyric records exported
856 metadata records exported
603 playback-progress records exported
4 artwork-cache entries skipped
0 active records modified
```

The same information must be written into the archive as JSON and optionally as plain text.

---

## 13. Repository and archive organisation

The NaviOS ZIP should contain only purposeful runtime files and deliberately organized project records.

### Recommended top-level structure

```text
NaviOS/
├── public/                 # Runtime application files
├── tests/                  # Active automated tests
├── docs/                   # Current documentation
│   ├── architecture/
│   ├── features/
│   ├── maintenance/
│   └── migration/
├── changelog/
│   ├── CHANGELOG.md
│   └── releases/
├── scripts/                # Maintained development and verification scripts
├── archive/                # Historical, non-runtime records
│   ├── repair-notes/
│   ├── retired-tests/
│   ├── old-migrations/
│   └── superseded-docs/
└── package.json or equivalent project metadata
```

### Classification rules

**Keep in `public/`** only files needed at runtime.

**Keep in `tests/`** only active, reproducible tests that correspond to current behavior. Name tests by feature rather than repair number where possible.

**Keep in `docs/`** current architecture, user-facing behavior, storage maps, and maintenance instructions.

**Keep in `changelog/`** release history and concise change records. Consolidate one-off fix notes into coherent release notes.

**Move to `archive/`** superseded repair notes, obsolete test scripts retained for historical reference, old schema experiments, and one-time diagnostic output.

**Delete only after review** generated logs, extracted temporary files, duplicate ZIPs, OS metadata such as `__MACOSX`, `.DS_Store`, and `._*`, and files proven to be unused generated debris.

### Important caution

Do not delete “non-functioning” records merely because they do not run. Some update notes and tests document fragile behavior and regression history. First classify each item as:

- active runtime dependency
- active test
- current documentation
- historical record worth archiving
- generated temporary artifact
- duplicate
- unknown, requires investigation

Unknown files remain untouched until their references and purpose are checked.

---

## 14. Changelog and testing reform

### Consolidated changelog

Create `changelog/CHANGELOG.md` using a consistent structure:

```markdown
## Current development
### Added
### Changed
### Fixed
### Deprecated
### Removed
### Security
```

Historical repair notes can be summarized under release-specific files while retaining the originals in `archive/repair-notes/` until their information is safely consolidated.

### Test organisation

Group tests by subsystem:

```text
tests/
├── playlists/
├── persistence/
├── export/
├── restore/
├── library/
├── metadata/
├── playback/
├── cache/
└── service-worker/
```

Each test should state:
- behavior under test
- required fixture
- pass/fail assertion
- associated regression or issue
- whether the test is static, unit, integration, or manual

Retire tests that only search source code for a string once stronger behavioral tests exist. Static checks remain useful as guards, but they are not substitutes for exercising the real click path, storage write, ZIP generation, or restore transaction.

---

## 15. Definition of done

The comprehensive export project is complete only when:

- all playlists can be exported together in one action;
- a user can select additional data categories;
- a versioned full backup can be generated;
- the archive validates before download;
- a backup can be validated without restoration;
- merge and replacement restoration paths work;
- rollback protection exists;
- counts and omissions are reported accurately;
- large exports do not freeze or exhaust typical browser memory;
- Unicode and macOS filename behavior is tested;
- service-worker caches do not serve stale export code;
- active tests and documentation are organized;
- obsolete records are archived or removed only after classification;
- existing NaviPlayer playlist and playback behavior remains intact.

---

## 16. Required workflow for future development messages

When this plan accompanies a future request, follow this sequence:

1. Open and inventory the newest supplied NaviOS archive.
2. Confirm which stage is being implemented.
3. Compare the archive against this plan and note any architectural differences.
4. Make surgical changes only to the required modules.
5. Add or update reproducible tests.
6. Run syntax checks and relevant regression tests.
7. Validate the final ZIP/archive.
8. Return one clearly named final build, not multiple ambiguous drafts.
9. Summarize the exact files changed, behaviors added, tests run, and remaining limitations.
10. Do not begin the next stage unless explicitly requested.

---

## 17. Next action

Begin with **Stage 0: storage and archive audit**, using the newest NaviOS archive. The audit should map actual persistence locations before Stage 1 is implemented. Once the storage map is complete, implement **Stage 1: Export all playlists** as the first functional delivery.

---

## 18. Roadmap amendment: restore-capable custom backups

**Effective after Stage 3 and before Stage 4.** This amendment supersedes conflicting Stage 1, Stage 2, Stage 3, and Stage 4 naming or restore-scope language above.

### Archive naming

- Portable playlist packages use `NaviPlayer Playlists YYYY-MM-DD.npexport.zip` in a future compatibility update; individual `.m3u8` import remains the established playlist import pathway.
- Selective NaviPlayer state packages use `NaviPlayer Custom Backup YYYY-MM-DD HH-mm.npbackup.zip`.
- Comprehensive backups use `NaviPlayer Backup YYYY-MM-DD HH-mm.npbackup.zip`.

The `.npbackup.zip` suffix is reserved for archives intended for NaviPlayer validation and restoration. It does not mean that every category is present; the manifest defines whether the backup is selective or comprehensive.

### Custom backup format

Stage 2's `naviplayer-custom-export` schema 1 is superseded by:

```json
{
  "format": "naviplayer-custom-backup",
  "schemaVersion": 1,
  "categories": [],
  "counts": {},
  "checksums": {},
  "warnings": [],
  "activeRecordsModified": 0,
  "mediaBinariesIncluded": false
}
```

Custom backups must calculate SHA-256 checksums, validate all declared payloads before download, retain the category-selection modal, exclude media binaries, and preserve absent categories as absent rather than serializing empty replacements.

### Stage 4 scope amendment

Stage 4 validation and restore must accept both current formats:

- `naviplayer-backup`, schema 1
- `naviplayer-custom-backup`, schema 1

It should also recognize legacy `naviplayer-custom-export`, schema 1 archives for validate-only inspection and an explicit compatibility migration where their unchecksummed contents can be safely mapped. Legacy archives must never be described as checksum-verified.

For custom backups, Stage 4 must display and restore only categories present in the manifest. Categories absent from a custom backup must remain untouched in Merge and Replace Selected Categories modes. Replace All NaviPlayer Data must not be offered for a selective custom backup unless the interface makes absent-category deletion explicit and separately confirmed.

Before writes, Stage 4 must create a rollback backup, validate the complete archive, show counts and warnings, and apply the existing conflict rules. Restore success requires re-reading and verifying committed records.
