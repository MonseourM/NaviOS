# Changelog

## Current development

### Added
- Stage 0 NaviPlayer storage architecture map.
- Stage 0 NaviPlayer export inventory.
- Archive move manifest for non-runtime project records.

### Changed
- Organized unmistakable root-level release records under `changelog/releases/`.
- Organized current topical guides under `docs/features/`.
- Archived historical repair notes, validation outputs, and retired test reports without changing runtime code.

### Fixed
- None. Stage 0 deliberately contains no runtime implementation changes.

### Deprecated
- None.

### Removed
- No project records were deleted. macOS packaging metadata is excluded only from the newly generated audited ZIP.

### Security
- No security behavior changed.

## Stage 1 - Bulk playlist export

### Added
- **Export All Playlists** in NaviPlayer's Data, Backup & Maintenance window.
- Versioned `naviplayer-playlists` schema 1 manifest, human-readable export report, and portable UTF-8 M3U8 files in one ZIP.
- Deterministic duplicate-filename handling, Unicode NFC normalization, invalid-character sanitation, unresolved-path preservation, remote-stream preservation, and per-playlist warnings.
- Reproducible Stage 1 export tests under `tests/export/`.

### Changed
- Renamed the NaviPlayer tool label to **Data, Backup & Maintenance** and grouped the new action under Quick Exports.
- Bumped the NaviOS service-worker cache and NaviPlayer module build query so Stage 1 code is not shadowed by stale cached assets.

### Removed
- Nothing. All pre-existing Data & Maintenance controls remain available.

## Stage 1 startup hotfix

### Fixed
- Corrected the playlist export module to import `stableMediaKey` from `state.js`, its actual defining module, instead of `utils.js`.
- Strengthened the export test fixture so duplicate imports from the same runtime module are both rewritten and exercised.

## Stage 2 - Custom selective export

### Added
- Integrated Create Custom Export modal in Data, Backup & Maintenance.
- Category counts, approximate sizes, portability explanations, privacy labels, select all/none, report and playlist options, progress, and cancellation.
- Versioned `naviplayer-custom-export` schema 1 archives with category folders and manifest counts.

### Changed
- Advanced NaviPlayer and service-worker build identifiers to deliver Stage 2 assets reliably.

### Removed
- Nothing. Existing export, backup, import, diagnostics, and maintenance controls remain unchanged.

## Stage 3 - Versioned full NaviPlayer backup

### Added
- Integrated Create Full NaviPlayer Backup modal with progress and cancellation.
- Standards-compliant `.npbackup.zip` archive, `naviplayer-backup` schema 1 manifest, category counts, SHA-256 checksums, warnings, and JSON report.
- Pre-download checksum validation, tamper-detection tests, and explicit media-binary exclusion.

### Changed
- Advanced NaviPlayer and service-worker build identifiers for Stage 3 delivery.

### Removed
- Nothing. Existing Stage 1/2 and legacy Data, Backup & Maintenance controls remain intact.

## Stage 3.1 - Restore-ready selective custom backup

### Added
- SHA-256 checksums and pre-download validation for selective custom backups.
- `naviplayer-custom-backup` schema 1 and `.npbackup.zip` selective-backup naming.
- Roadmap amendment defining Stage 4 support for full, custom, and legacy selective archives.

### Changed
- Renamed Create Custom Export to Create Custom Backup.
- Shared the Stage 3 checksum and validation primitives instead of creating a second incompatible validator.
- Advanced NaviPlayer and service-worker build identifiers.

### Removed
- New archives no longer use `naviplayer-custom-export`; Stage 4 compatibility handling remains planned for existing schema 1 files.

## Stage 4 - Backup validation and restore

### Added
- Integrated validate-only and restore flows for full and selective `.npbackup.zip` archives.
- SHA-256 verification, schema/format checks, category preview, Merge, Replace Selected, and full-backup-only Replace All Supported Data.
- Timestamped persisted rollback snapshots and automatic rollback on restore or verification failure.
- Legacy custom-export inspection and explicit unchecksummed compatibility acknowledgment.
- Behavioral restore tests for valid, tampered, selective, and legacy archives.

### Changed
- Added the existing bundled zip.js runtime to NaviPlayer for standards-compliant ZIP reading.
- Improved ID-less playlist matching to require name plus content signature rather than name/order.
- Playback progress merge now honors newer available timestamps.
- Advanced NaviPlayer and service-worker build identifiers.

### Removed
- Nothing. Existing Data, Backup & Maintenance controls remain intact.

## Stage 4.1 - Backup and restore modal polish

### Added
- Shared accessible modal shell with Escape, backdrop dismissal, focus trap, focus restoration, and single-modal handling.
- Responsive full-screen mobile sheets and safe-area-aware action footers.
- Styled backup file picker with filename truncation.

### Changed
- Progress bars/status regions appear only during active work.
- Close controls are compact square buttons instead of oversized vertical controls.
- Backup, custom backup, restore, and validate dialogs now share NaviPlayer spacing, surfaces, cards, typography, and action placement.
- Advanced NaviPlayer, context stylesheet, and service-worker build identifiers.


## Stage 4.2 - Artwork backup and restore

### Added
- Strict artwork classification, SHA-256 deduplication, indexes/reports, selectable backup levels, restoration, rollback, and safety limits.

### Changed
- Full backups now include confidently classified covers; generated thumbnails remain optional in custom backups.
- Shared hash utilities prevent circular module dependencies.

## Stage 4.3 - Status History and tool-window repair

### Added
- Persistent searchable Status History tool with severity/source classification, copy, clear, pause and JSON export.
- Duplicate status coalescing and bounded 100-memory/50-persisted history.

### Fixed
- Shared desktop resize geometry, resize handle sizing, persistence churn during resize, stale off-screen rectangles, and viewport recovery.
- Mobile tool windows now use bounded safe-area sheets with dragging/resizing disabled.

## Stage 4.4 - Embedded caption selection and final resize repair

### Added
- Browser-native embedded caption discovery, labeled multi-track selector, Off state, remembered preference, and embedded/external distinction.

### Changed
- Existing caption controls now open the selector instead of showing every TextTrack simultaneously.
- Desktop tool resize target increased to 44 px with visible affordance and live resize outline.
- Advanced NaviPlayer and service-worker build identifiers.

### Limited
- Unsupported container subtitle streams and bitmap subtitles still require browser support or external SRT/VTT files.

## Stage 4.5 - Final caption and Status History UI

### Added
- Embedded/external caption chooser in Metadata > Uploads beside Upload SRT/VTT.

### Changed
- Status History controls are sticky and remain visible while entries scroll.
- Pause Capture, Clear and Export Log use equal-width aligned actions; mobile reflows intentionally.
- Advanced NaviPlayer and service-worker build identifiers.

### Decision
- No small-screen warning: supported responsive/mobile layouts remain the correct behavior.
- Status History export remains separate from Workspace Layout export to avoid mixing logs with UI configuration.

## Stage 4.6 - Final theme-safe UI polish

### Changed
- Renamed data/export/maintenance sections and controls to describe actual files, formats and effects.
- Reduced caption and backup-dialog heading scale; added artwork-option spacing.
- Expanded Help for captions, backups/restores, artwork, Status History and tool windows.
- Kept new surfaces theme-variable-driven across light, dark and accent themes.

### Decision
- Tiny-screen handling belongs at NaviOS shell level. NaviPlayer continues responsive degradation without a local warning.

## NaviOS compact viewport and security hardening

### Added
- Shell-level compact viewport advisory using Visual Viewport measurements, keyboard suppression, debounce, dismissal and reduced-motion support.
- Full NaviOS security audit and deployment-hardening guidance.
- Security regression tests for headers, exact-origin CORS, dotfile denial and postMessage scoping.

### Security
- Removed wildcard proxy CORS and reject cross-site API requests.
- Added defense-in-depth browser headers for Node and static hosting.
- Denied dotfiles from static serving and narrowed NaviPlayer diagnostic postMessage fallback.


## Public release security hardening

### Added
- Static Cloudflare deployment profile, optional-service quarantine, report-only CSP and Pages routing.
- Archive/JSON safety guards, persistent-folder scan ceilings, server rate limits and stricter NaviPlayer restore validation.
- GitHub security policy, Dependabot, CodeQL workflow, vendored hash verification and CycloneDX SBOM.

### Security
- Static official builds refuse connected backend operations.
- Traversal, duplicate archive names, compression bombs, oversized expansion, prototype keys and pathological JSON structures are rejected.

## Application boundary hardening with large-media profiles

### Security
- Added purpose-specific NaviComics limits supporting 4.5 GiB JP2 pages, 256 GiB archives and 1 TiB declared expanded content while retaining traversal, duplicate, nesting and compression-bomb checks.
- Kept NaviPlayer source media uncapped; backup-state limits remain separate.
- Hardened NaviPlayer/NaviWriter file-intent source and payload validation.
- Hardened NaviWriter imported HTML URL/style sanitization.
- Added dormant console-worker source, output and log ceilings plus worker shutdown.
- Hardened service-worker cache boundaries and code asset MIME mismatch handling.
- Added artwork decoded-dimension limits.

## Final documentation and security-audit pass

### Added
- Comprehensive GitHub README with feature/deployment/security overview, AI-assistance disclosure and stable screenshot links.
- Screenshot contribution folder/guide, contributor guide, source setup guide, user guide and concise AI project brief.
- Final security audit, secure-rendering migration guide, in-app setup/help source and generated CSP compatibility report.
- Shared conservative rich-HTML/URL rendering helper wired into the shell for staged migrations.
- Documentation and secure-render source regression tests.

### Security
- CSP enforcement remains deliberately deferred; the generated report quantifies remaining inline/eval/srcdoc/dynamic-script compatibility work.
