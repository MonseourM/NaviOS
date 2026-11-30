# Changelog

This changelog documents the current development integrated development history of NaviOS. NaviOS has not received a public stable release. Dates and internal app versions describe development milestones rather than guaranteed public compatibility. Historical implementation records and validation reports live under `docs/project-records/`.

## Current development integrated development build

### Distribution and repository
- The intended release is one complete ZIP containing `public/`, tests, reference services, documentation, licenses, verification scripts, configuration, fixtures, and project records.
- `public/` remains the canonical static frontend source. Optional external services remain separate trust boundaries.
- Added Node version guidance, canonical verification, SHA-256 release manifests, offline asset checks, and organized historical milestone records.
- Restored the comprehensive root README, screenshot placeholders, installation guidance, application catalog, NaviBypass instructions, and NaviCode backend operator guidance.
- Expanded known issues into a pre-release validation register covering every major subsystem.

### Shell, profiles, accessibility, and settings
- Added the windowed desktop shell, shelf/drawer, workspaces, themes, wallpaper, accent/transparency controls, notifications, Control Center, responsive layouts, accessibility behavior, offline manual, and NaviStatus diagnostics.
- Added owner and additional profiles, per-profile Web Storage/IndexedDB namespaces, app visibility rules, launch-time policy enforcement, and removal of already-open blocked windows.
- Added centralized Resource Limits with Safe, Balanced, High, and Custom profiles for NaviPack, NaviCode, and Files while retaining non-overridable security invariants.
- Restored utility-window and dialog scrolling and added direct NaviStatus wheel/touch handling.
- Added a dismissible compact-workspace notice to NaviCode and NaviPack for viewports below 760 px wide or 520 px high; users may rotate/maximize or continue with scrollable controls.

### Files and local data
- Added persistent folders, file/folder operations, imports, previews, downloads, trash, app handoff, backup/restore integration, and profile-scoped IndexedDB behavior.
- Added policy-aware batch and preview limits through central Resource Limits.

### NaviWriter
- Integrated the maintained NaviWriter application, rich document editing, document imports/exports, writing-history and manuscript workflows, sprint tools, PDF-related processing, recovery, and local document dependencies.
- Marked NaviWriter Portable as discontinued/archived rather than maintained.

### NaviPlayer
- Integrated library management, audio/video playback, local HLS, captions, playlists, resume history, artwork, waveform-related work, TV controls, persistent folders, exports/backups, validation, and maintenance/status-history work.
- Added structural NaviPack regression preset evidence without overstating playback certification.

### NaviComics, NaviPhotos, NaviCamera, and utilities
- Added comic reading/library workflows, image/gallery workflows, notes/date/status/utility apps, and shared Files integration.
- Expanded NaviCamera with photo, video, burst, interval, document, screenshot, filters, crop zoom, brightness, switching, recent captures, Files output, NaviPhotos handoff, responsive viewfinder controls, and permission-first startup.
- Removed the duplicate Recent Captures presentation, moved Quick Controls above the actual recent-capture panel, and retained one functional recent-capture control.

### NaviCode J.1 and J.2
- Added CodeMirror 6, tabs, drafts, Files tree integration, local imports/exports, persistence, recovery, language packages, executable language packs with consent, preview, completion, syntax highlighting, responsive splitters, and theme integration.
- Added project snapshots, project-wide search, JavaScript/TypeScript Problems, normalized worker paths, definitions/references/rename planning, dependency evidence, bounded per-file History, panel toggles, and restrictive sandboxed preview.
- Added large-file/reduced-mode behavior and centralized resource-policy integration.

### NaviCode J.3
- Added a dormant bring-your-own-backend UI and protocol client using `navicode.remote/1` capability negotiation.
- Added authenticated handshake, operator/region/resource disclosure, workspace lifecycle, remote files, ETag saves, move operations, command/Git/port capability methods, explicit two-stage upload approval, bounded audit logs, and short-lived WebSocket tickets.
- Added OpenAPI, operator guide, threat model, stop conditions, and a live conformance backend that deliberately refuses real execution.
- Added NaviCode backend configuration evidence to NaviStatus without calling configuration “connected.”

### NaviPack
- Added Gather, virtual workspaces, Inspect diagnostics, dependency graphs, Build Contracts, Application/Bundle intent, entry-point selection, compilation, worker/asset handling, portable HTML, release-folder/PWA outputs, clean source, reports, recovery, logs, presets, and Stage 12 hardening.
- Added ZIP creation/opening/mutation/integrity, AES-256, TAR/PAX, GZIP/TAR.GZ/TGZ, BZIP2/TAR.BZ2, XZ/TAR.XZ, extraction-only RAR conversion, and consent-gated 7z LZMA2 creation/extraction/testing/encryption/solid profiles.
- Added storage/memory preflight, OPFS staging, cancellation, Workers, transferables, archive-bomb safeguards, deterministic ordering, resource profiles, and interoperability fixtures.
- Added a comprehensive NaviPack article to the active Offline Manual registry.

### Security and deployment
- Added CSP and static-hosting safeguards, password non-persistence, archive path checks, integrity checks, separate-origin connected-service validation, HTTPS/loopback policy, explicit operator disclosures, fail-closed handshakes, upload consent, and token-safe WebSocket design.
- Documented that browser profiles are not cryptographic isolation and that external backends cannot be made safe by frontend code alone.

## Current integrated state - 2026-11-28

### Fixed
- NaviStatus now uses one authoritative scrolling element and forwards wheel input to it, avoiding the state where content moves only after grabbing the scrollbar.
- NaviCode mobile uses a visible two-row flex header with a touch-scrollable command strip; New, Import, Save, Export, Preview, project tools, Remote and More remain reachable.
- NaviCamera shortcut guidance is in normal document flow and no longer overlays capture controls. The right rail stacks Recent Captures and Quick Controls at the top rather than pinning controls near the page bottom.
- NaviPack uses its own icon as the canonical app icon and prevents title/eyebrow collisions.
- Utility windows and long dialogs regain appropriate scrolling while editor/media apps keep specialized internal scroll handling.
- Blocked applications are enforced at launcher, launch and open-window layers; non-owner profile storage uses separate Web Storage and IndexedDB namespaces.

### Added
- NaviPack Stage 12 archive/application hardening and comprehensive in-app How To guidance.
- Central Resource Limits profiles for NaviPack, NaviCode and Files.
- NaviCode J.2 project search, JavaScript/TypeScript Problems and bounded per-file History.
- NaviCode J.3 backend-neutral remote protocol, explicit upload planning, ETag saves, short-lived WebSocket tickets, threat model, OpenAPI definition and nonexecuting conformance backend.
- BZIP2, XZ, 7z and extraction-only RAR support in NaviPack in addition to ZIP, TAR and GZIP families.
- NaviCode backend evidence in NaviStatus.

### Documentation
- Rewrote README, AI handoff and known issues for the integrated repository.
- Moved non-runtime milestone, release, validation and dependency records into `docs/project-records/`.

# NaviOS Changelog

This file is the public, release-oriented project history. Detailed internal implementation notes remain in [`changelog/CHANGELOG.md`](changelog/CHANGELOG.md), [`changelog/releases/`](changelog/releases/), and the linked feature/security documents.

NaviOS did not begin with strict semantic-versioned releases. Earlier work is therefore grouped by implementation era rather than pretending every historical archive was a formal release.

## Current development

### Vercel deployment migration

- Replaced the incorrect Express Vercel preset with a framework-free static configuration that runs `npm run vercel-build` and publishes `public/`.
- Translated browser security, CSP Report-Only, service-worker scope and cache headers into `vercel.json`.
- Deliberately omitted an SPA catch-all rewrite so missing JavaScript/CSS/WASM returns 404 instead of shell HTML.
- Added a Vercel preflight checking the static runtime profile, optional-service quarantine, public assets, 95 MiB per-file ceiling, required headers, output directory and absence of public Functions.
- Added Vercel deployment/rollback documentation and a static 404 page. Cloudflare Pages remains an alternative compatibility target.

### Documentation and licensing

- Added the project-wide MIT license in `LICENSE` and `LICENSE.md`, using the copyright holder **MonseourM** and preserving third-party licensing under `LICENSES/`.
- Added `KNOWNISSUES.md` covering security gaps, browser/format compatibility, large-file caveats, testing limits, operational risks, and support boundaries.
- Added this root release-oriented changelog while preserving detailed implementation history under `changelog/`.
- Added a comprehensive GitHub README, screenshot placeholders/guide, setup and user documentation, contributor guidance, an AI project brief, and explicit disclosure that the human-directed project was assisted by Microsoft Copilot powered by GPT-5.6.

### Security and public release

- Added the final security audit and generated CSP compatibility inventory.
- Added a shared conservative secure-render helper and migration guidance; CSP remains report-only until compatibility debt is removed application by application.
- Added static Vercel defaults, optional-service quarantine, Vercel headers/routing, exact-origin server policy, API rate limiting, SSRF defenses, archive/JSON guards, service-worker cache boundaries, GitHub security automation, SBOM generation, and vendored-asset verification.
- Added purpose-specific large-file profiles: NaviPlayer source media remains uncapped; NaviComics permits high-capacity ZIP64/JP2 workflows while retaining traversal, duplicate, nesting, expansion, and compression-bomb checks.

See:
- [`docs/security/FINAL-SECURITY-AUDIT.md`](docs/security/FINAL-SECURITY-AUDIT.md)
- [`docs/security/PUBLIC-RELEASE-HARDENING-REPORT.md`](docs/security/PUBLIC-RELEASE-HARDENING-REPORT.md)
- [`docs/security/APPLICATION-BOUNDARY-HARDENING.md`](docs/security/APPLICATION-BOUNDARY-HARDENING.md)
- [`docs/security/SECURE-RENDERING-MIGRATION.md`](docs/security/SECURE-RENDERING-MIGRATION.md)

## 2026 NaviPlayer data portability and interface program

- Audited and documented NaviPlayer storage and export surfaces.
- Added bulk portable playlist ZIP export.
- Added selective `.npbackup.zip` backups, complete backups, manifest schema, SHA-256 checksums, pre-download validation, reports, progress and cancellation.
- Added validate-only inspection, Merge and Replace Selected restoration, full-backup Replace All, rollback snapshots, post-write verification, legacy compatibility gates, and selective-category preservation.
- Added deduplicated content-addressed artwork backup/restore with cover/reference/thumbnail levels and safety limits.
- Added Status History, repaired draggable/resizable Tools windows, polished desktop/mobile export and restore dialogs, and clarified Data, Backup & Maintenance labels.
- Added browser-exposed embedded-caption selection alongside external SRT/VTT captions.

Detailed stages:
- [`docs/architecture/naviplayer-data-export-backup-roadmap.md`](docs/architecture/naviplayer-data-export-backup-roadmap.md)
- [`docs/features/naviplayer-stage-1-playlist-export.md`](docs/features/naviplayer-stage-1-playlist-export.md)
- [`docs/features/naviplayer-stage-2-custom-export.md`](docs/features/naviplayer-stage-2-custom-export.md)
- [`docs/features/naviplayer-stage-3-full-backup.md`](docs/features/naviplayer-stage-3-full-backup.md)
- [`docs/features/naviplayer-stage-3-1-custom-backup.md`](docs/features/naviplayer-stage-3-1-custom-backup.md)
- [`docs/features/naviplayer-stage-4-restore-validation.md`](docs/features/naviplayer-stage-4-restore-validation.md)
- [`docs/features/naviplayer-stage-4-2-artwork-backup.md`](docs/features/naviplayer-stage-4-2-artwork-backup.md)
- [`docs/features/naviplayer-stage-4-3-status-history.md`](docs/features/naviplayer-stage-4-3-status-history.md)
- [`docs/features/naviplayer-stage-4-4-embedded-captions.md`](docs/features/naviplayer-stage-4-4-embedded-captions.md)
- [`docs/features/naviplayer-stage-4-5-final-ui.md`](docs/features/naviplayer-stage-4-5-final-ui.md)
- [`docs/features/naviplayer-stage-4-6-final-polish.md`](docs/features/naviplayer-stage-4-6-final-polish.md)

## 2026 unified NaviOS and application work

- Unified the NaviOS desktop shell, window management, workspace behavior, themes, wallpaper, accessibility, service-worker update paths, status/diagnostics, app shelf and responsive compact-viewport handling.
- Expanded NaviWriter local document/import/PDF/OCR workflows and documented audit/merge history.
- Added/refined NaviComics, NaviCamera, NaviPhotos, NaviDate, Navigator/NaviGate, NaviNotes, Files, Settings, NaviStatus, utilities, NaviShare protocol surfaces and supporting documentation.
- Added static Vercel deployment as the official profile and retained optional connected/self-hosted services as explicitly configured forks.

Additional histories:
- [`changelog/releases/CHANGELOG-MERGE.md`](changelog/releases/CHANGELOG-MERGE.md)
- [`docs/phase-a/BASELINE-AUDIT.md`](docs/phase-a/BASELINE-AUDIT.md)
- [`docs/phase-b/NAVIWRITER-AUDIT.md`](docs/phase-b/NAVIWRITER-AUDIT.md)
- [`docs/PHASE-I-OFFLINE-DEPLOYMENT.md`](docs/PHASE-I-OFFLINE-DEPLOYMENT.md)
- [`docs/features/Navispace-README.md`](docs/features/Navispace-README.md)
- [`docs/features/NaviBypass-Guide.md`](docs/features/NaviBypass-Guide.md)
- [`docs/features/NaviDate-NaviCamera-Notes.md`](docs/features/NaviDate-NaviCamera-Notes.md)
- [`docs/features/TOTE-NAVIPHOTOS-README.md`](docs/features/TOTE-NAVIPHOTOS-README.md)

## Archive policy

Historical full builds should be stored as tagged GitHub Releases or a separate archive repository, not committed into the active source tree. See [`docs/ARCHIVE-POLICY.md`](docs/ARCHIVE-POLICY.md).

### Vercel validation details

- Added `tests/vercel-deployment.test.mjs`, a Vercel migration report, GitHub workflow preflight, alternative Cloudflare documentation, and a post-deployment verification checklist.

## NaviCode J.1 Foundation Review Build - 2026-11-27
- Registered NaviCode as a first-class `navi://code` application.
- Added local Files/File Broker integration, tabbed text editing, recovery, find/replace, diagnostics, formatting, responsive controls, and sandboxed preview.
- Added NaviCode assets to the offline service-worker core.
- Removed macOS metadata files that prevented the canonical verifier from passing.
- Full J.1 remains pending a pinned, locally bundled CodeMirror 6 dependency and browser/device validation.

## NaviCode J.1 CodeMirror Integration Review - 2026-11-27
- Replaced the temporary native editing surface with the supplied, locally bundled CodeMirror 6 runtime.
- Added syntax support for HTML, CSS, JavaScript/JSX, TypeScript/TSX, JSON, Markdown, XML/SVG, Python, YAML, shell scripts, properties/INI, and plain text.
- Added multiple selections, history, folding, bracket matching, autocompletion infrastructure, CodeMirror search, active-line highlighting, and configurable wrapping/tab width.
- Added safe user-installed language profiles. Profiles are declarative JSON stored locally and cannot execute JavaScript.
- Added CodeMirror to the offline application shell and recorded pinned dependency provenance and licensing.

## NaviCode hosted-path correction - 2026-11-28
- Corrected the NaviCode iframe from an origin-rooted `/apps/navicode/` URL to a deployment-relative `apps/navicode/` URL so GitHub Pages repository subpaths resolve correctly.
- Added a hosted-path regression contract.
- Clarified the planned `.nclanguage.zip` extension-pack architecture and separated syntax support from language execution runtimes.

## NaviCode executable language packages and search-panel repair - 2026-11-28
- Added executable `.nclanguage.zip` installation with manifest/API compatibility checks, SHA-256 verification, ZIP traversal and size limits, duplicate detection, extension-conflict consent, persistent integrity checks, automatic disablement, update rollback, and removal.
- Added an explicit executable-code trust screen. Static source checks reduce obvious risk but are not represented as a sandbox.
- Added a packaged Glimmer demonstration language and test fixture.
- Removed the obsolete pre-CodeMirror find/replace panel whose close button no longer had a handler. NaviCode now uses CodeMirror search exclusively, with its close control and Escape both calling CodeMirror's close API.
- Added language-pack manager and ZIP reader to the explicit offline core.

## NaviCode live editor, Files tree, preview, and session persistence repair - 2026-11-28
- Fixed the empty-state overlay hiding an active CodeMirror document.
- Rebuilt the Files tree against NaviFS root/child contracts.
- Added persistent tabs, drafts, active document, text, selections, and expanded folders.
- Added missing-source draft recovery and live-document preview synchronization.
- Refreshed Files and session state after successful saves.

## NaviCode native window and bounded-editor polish - 2026-11-28
- Removed Navigator-specific browser chrome from integrated NaviCode, NaviWriter, and NaviPlayer windows while preserving the NaviOS titlebar and window controls.
- Fixed the editor height chain so the NaviCode status bar remains visible for long documents.
- Avoided unsafe automatic NaviFS workspace refresh during initial tree render.
- Added retryable and dismissible Files refresh errors.

## NaviCode theme, active-workspace tree, and split preview - 2026-11-28
- Re-themed CodeMirror gutters and editor chrome from NaviOS variables and added live theme synchronization.
- Scoped Files rendering and folder creation to the active workspace without invoking the failing refresh wrapper.
- Replaced modal preview with a resizable in-app split and compact stacked layout.

## NaviCode startup, splitter, and live Files repair - 2026-11-28
- Removed a stale listener targeting the deleted preview dialog, which caused startup failure and blocked NaviFS event registration.
- Replaced outward CSS resizing with a bounded pointer splitter modeled after existing NaviOS app interactions.
- Made New create real NaviFS files immediately and strengthened file/folder creation refresh verification.

## NaviCode Files contract, autocomplete stability, and scrollbars - 2026-11-28
- Rebuilt the file tree from workspace-filtered `NaviFS.all()` rather than the forbidden `children(null)` call.
- Prevented silent autosave from reconstructing CodeMirror and dismissing active completion lists.
- Themed CodeMirror completion surfaces and all NaviCode scrollbars from NaviOS variables.

## NaviCode self-contained interaction and pack preview - 2026-11-28
- Defaulted Files to editor-supported files with an explicit Show all files toggle.
- Synchronized active tabs with Files selection and visibility.
- Replaced all remaining browser prompts, alerts, and confirmations with themed NaviCode dialogs.
- Added an explicitly declared executable language-pack preview capability rendered in NaviCode's sandboxed preview iframe.

## NaviPack Chunk 1 integrated foundation - 2026-11-28
- Added NaviPack as a first-class NaviOS application at `navi://pack`.
- Integrated the 0.1 foundation shell into native NaviOS windowing and themes.
- Added NaviPack assets to NaviOS offline precache and removed nested PWA ownership.
- Preserved the Chunk 1 boundary: no intake, virtual filesystem, inspection, compilation, or archive operations.

## NaviPack Chunk 2 workspace - 2026-11-28
- Replaced the foundation dashboard with a bounded three-pane workspace.
- Added file/folder/drop/ZIP intake, stable VFS metadata and hashes, hierarchy, text/binary preview, workspace operations, and IndexedDB save/reopen.

## NaviPack Chunk 3 Inspector - 2026-11-28
- Enabled Inspect with project/entry detection, dependency graph, inventory, and structured diagnostics.
- Added static dependency extraction across HTML, CSS, modules, workers, service workers, fetch, import-meta URLs, and source maps.
- Added missing, external, dynamic, unreferenced, duplicate, artifact, cycle, path, case, JSON, JavaScript, HTML ID, and output-compatibility findings.

## NaviPack Chunks 4–5 - 2026-11-28
- Added persistent, comparable Build Contracts with all Stage 10 fields.
- Added CSS import resolution, loop detection, URL rewriting, ordering, boundaries, and optional minification.
- Added JavaScript role classification, classic-order preservation, syntax checks, module graphing, and safe embedded-script escaping.

## NaviPack Chunk 6 - 2026-11-28
- Added data-URL, embedded-registry, and external asset placement planning.
- Added image/font/JSON/media/PDF/template/WASM classification and literal-reference rewriting.
- Added worker discovery, Blob URL runtime and cleanup, PDF.js worker guidance, and unsupported-pattern diagnostics.
- Added a concrete TAR/GZIP/BZIP2/XZ/7z/RAR capability roadmap while preserving ZIP as the Chunk 8 core.

## NaviPack 0.8 startup repair - 2026-11-28
- Rewrote the malformed output builder whose syntax error prevented the NaviPack module graph and all controls from starting.
- Added an every-module syntax and startup-binding packaging gate.

## NaviPack Bundle intent - 2026-11-28
- Added Auto/Application/Bundle project intent to Build Contracts.
- Removed entry-point requirements from Bundle and auto-without-entry workspaces.
- Added deterministic document/media/source bundle packaging with optional inventory and SHA-256 manifest.

## NaviPack Stage 9 and Build fixes - 2026-11-28
- Fixed Bundle package preview, durable Build Contract persistence, and ZIP filenames containing spaces.
- Added AES-256 encrypted ZIP builds with transient confirmed passwords.
- Added storage/memory preflight, OPFS temporary staging and cleanup, and transferable worker infrastructure.

## NaviPack Stages 10–11 - 2026-11-28
- Added NaviWriter/NaviPlayer regression presets and hash evidence.
- Added bounded workspace checkpoints, build history, recovery view, and resizable live build log.
- Added keyboard shortcuts and responsive/accessibility refinements.

## NaviPack 0.12 archive formats - 2026-11-28
- Added TAR, GZIP, TAR.GZ, and TGZ creation/opening for Bundle projects.
- Added PAX long/Unicode paths, traversal rejection, deterministic ordering, progress and cancellation.
- Improved compact NaviPack header/toolbars and added NaviCode/NaviPack to Navispace & versions.

## NaviPack Expansion B1 - 2026-11-28
- Added BZIP2, TAR.BZ2, XZ and TAR.XZ with pinned local WASM engines.
- Added shared compressor Worker, transferables, memory/storage/bomb safeguards and format-aware controls.
- Added explicit Node ESM scopes, Node engine policy, `.nvmrc`, and `.node-version`.

## NaviPack Expansion B2 - 2026-11-28
- Added extraction-only RAR4/RAR5 intake, passwords, solid archives and conversion through Bundle outputs.
- Added RAR Worker isolation, transferables, path/size/ratio guards and explicit multi-volume refusal.

## NaviPack Expansion B3 - 2026-11-28
- Added consent-gated lazy 7z WASM intake/export with create, test, extract, encryption and solid controls.
- Added low-memory, balanced and maximum resource profiles, transferables, cancellation and bomb/path limits.

## Central Resource Limits - 2026-11-28
- Added shared NaviResourcePolicy and Settings → Resource Limits.
- Added Safe/Balanced/High profiles, per-app custom overrides, export/import/reset and device estimates.
- Wired NaviPack and NaviCode to effective resource policy while retaining non-overridable security checks.

## NaviPack Stage 12 hardening - 2026-11-28
- Added a frozen 24-fixture regression matrix and manual browser/device plan.
- Added comprehensive NaviPack content to NaviOS How To and offline precache.
- Updated superseded assertions to current format, version and 7z encryption behavior.
- Fixed ZIP add mutation using an out-of-scope callback variable.

## NaviCode Phase J.2 and Offline Manual repair - 2026-11-28
- Added worker TypeScript/JavaScript project intelligence, search, Problems, definitions/references/rename planning, diff and project persistence.
- Registered NaviPack guidance in the active Offline Manual card registry.

## NaviCode J.2 startup repair - 2026-11-28
- Loaded the J.2 controller as an actual module after J.1 startup.
- Added the missing visible Diff action.
- Removed duplicate J.1 import risk and added an HTML-to-controller startup gate.

## NaviCode J.2.2 project tools - 2026-11-28
- Fixed Problems path normalization and excluded HTML/custom-language files from TypeScript diagnostics.
- Made Project Search, Problems and History toggle closed when clicked again.
- Replaced Diff with bounded per-file editing history.

## NaviCode J.3 remote protocol reference - 2026-11-28
- Added dormant BYO-backend remote mode, protocol negotiation, operator/limit disclosure, workspace lifecycle and remote files.
- Added explicit two-step upload consent, ETag saves, short-lived WebSocket tickets, bounded audit log and preview-port listing.
- Added OpenAPI, nonexecuting conformance backend, threat model, operator guide and stop conditions.

## System reliability repairs - 2026-11-28
- Fixed NaviCode Remote direct click binding.
- Restored NaviStatus scrolling and added NaviCode backend status evidence.
- Removed NaviPack duplicate in-app icon.
- Enforced blocked applications at launch, launcher visibility and open-window layers.
- Regression-checked per-profile IndexedDB and Web Storage namespacing.

## UI accessibility and NaviCamera redesign - 2026-11-28
- Canonicalized the NaviPack icon and repaired its brand collision.
- Made NaviCode toolbar controls reachable on mobile.
- Restored utility-window and dialog scrolling.
- Added capture-first responsive NaviCamera presentation.
### Attribution, reporting, and security review
- Added prominent README attribution explaining that Microsoft Copilot powered by GPT-5.6 performed most implementation work under the project owner's direction and review.
- Standardized development-status wording across repository documents.
- Removed private-contact guidance; security reports now use GitHub Private Vulnerability Reporting or private draft security advisories, while ordinary fixes use issues and pull requests.
- Added a source security audit covering CSP, dynamic execution, profile isolation, remote backends, archive parsers, DOM sinks, service workers, external navigation, secrets, dependencies, and prioritized follow-up actions.
