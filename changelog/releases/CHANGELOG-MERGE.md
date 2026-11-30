# NaviOS Canonical Merge Change Log

## Canonical merge iteration 1

### Objective
Replace the duplicated static-ready and backend-ready frontend trees with one canonical project while retaining backend-ready behavior as the conflict authority.

### Source preference
- `navios-backend-ready` was used as the baseline.
- `navios-backend-ready/public` became the canonical frontend.
- Static-only files were copied into `public/` only when no backend-ready counterpart existed.
- When both variants contained a path with different bytes, the backend-ready file was retained and the conflict recorded in `docs/frontend-merge-manifest.json`.

### Merge summary
- Identical frontend files: 119
- Static-only files copied: 16
- Conflicts where backend-ready won: 4

### Structural changes
- One canonical frontend now lives in `public/`.
- Connected services remain separate at the project root (`remote/`, `bypass-relay/`, and `bypass-site/`).
- Added `config/static.profile.json` and `config/connected.profile.example.json` as deployment-profile documentation. These files are not injected into runtime code in this iteration, avoiding behavior changes.
- Added `scripts/build-releases.py` to generate static and connected release trees and ZIPs from the canonical source.
- Added `scripts/verify-project.py` for structural and macOS-metadata checks.
- Added `.gitignore` rules for macOS metadata, generated release archives, logs, and local environment files.

### Cleanup
Removed `.DS_Store`, AppleDouble `._*` files, and all `__MACOSX` directories.

### Stability policy
This iteration intentionally does not redesign UI, rewrite NaviGate, change storage keys, alter service-worker scope, or inject deployment profiles into runtime behavior. Backend-ready files remain authoritative to preserve the most-tested variant.

### Known caveats
- Proxy, hosted-browser, Wisp, and public-site compatibility still require their original independent services and deployment validation.
- Static mode retains the canonical frontend but does not create backend capability on a static host.
- Existing fixture/test reports remain evidence of their recorded test runs, not certification of live public deployment.

## Complete app payload restoration

- Restored the complete backend-ready NaviWriter payload (50 files) from the unmerged source archive.
- Restored the complete backend-ready NaviPlayer payload (42 files) from the unmerged source archive.
- Revalidated every local `src` and `href` reference in both app entry documents after stripping query-string cache keys.
- Backend-ready app payloads remained authoritative, matching the project merge policy.

## Unified repository and runtime capability iteration

- Confirmed `public/` as the single Cloudflare/GitHub frontend source while retaining the existing backend-ready service implementations.
- Added `public/runtime-config.js` as a checked-in, secret-free deployment configuration surface.
- Added `public/runtime-capabilities.js` with independent relay, snapshot, hosted-browser, local-storage, browser-online, and offline states.
- Added a global workspace-status indicator and detail panel. It distinguishes unconfigured optional services from errors and explicitly states that local apps remain available.
- Connected the status system to the existing `navios-backend-state` events rather than replacing the tested backend connection implementation.
- Retained backend service paths to avoid breaking existing Render, Vercel, process, and guide references; documented the compatibility mapping in `services/README.md`.
- Added `UNIFIED-REPOSITORY.md` describing GitHub, Cloudflare Pages, optional service deployment, and secret handling.
- Removed all macOS metadata from the repository.
- Restored the complete backend-ready NaviWriter and NaviPlayer payloads from the original unmerged archive after validation detected two missing NaviWriter vendor files in the supplied canonical baseline.

## Phase A baseline audit and dock status placement
- Added the Phase A audit register and baseline audit documentation under `docs/phase-a/`.
- Added a static regression check under `tests/phase-a/`.
- Added an exportable runtime diagnostic collector for profile, origin, viewport, desktop dimensions, IndexedDB, storage estimate, service worker, backend states, recent errors, and rejected imports.
- Moved Workspace Status into the existing app dock. The detail panel remains a popover anchored to the dock control instead of a permanent fixed overlay above application windows.

## Phase B NaviWriter stabilization
- Stabilized opaque backgrounds for NaviWriter modules and panels.
- Added bounded, responsive document-export preview and modal layouts.
- Corrected mobile Documents panel spacing, controls, card widths and safe-area padding.
- Audited every NaviWriter JavaScript file for syntax errors and documented runtime-only risks under `docs/phase-b/`.
- Stabilized Workspace Status in a dedicated dock slot and anchored its popover to the closest dock edge.

## Phase B.2 resilient layout repair
- Split the system control hit targets: system icon opens Workspace Status; time/date opens NaviTime.
- Added Settings access to Workspace Status.
- Physically moved the document count into the Expand/Collapse control group, removing reliance on cascade-only placement.
- Replaced the export hierarchy's shared legacy classes with exclusive `pb2-export-*` classes and one authoritative layout.
- Bumped the NaviWriter stabilization stylesheet cache key to v2.

## Phase B.3 artifact and cache correction
- Corrected the actual late-running `export-tree-preview.js` renderer; Phase B.2 had patched the wrong renderer and therefore never changed emitted export rows.
- Applied the same exclusive `b3-export-*` contract to the primary export renderer.
- Rotated the NaviOS service-worker cache to `navios-phase-b3-20261030`; the previous worker used `ignoreSearch:true`, so query-string cache bumps could not invalidate stale assets.
- Added `data-navios-build="phase-b3"` and a v3 stylesheet URL for deployment verification.
- Added an exact renderer-contract test that fails if legacy export classes remain in the active renderer.

## Phase B.4 deep runtime repair
- Traced the visible hybrid export layout to the active `app.js` renderer: B.3 changed its outer class but left legacy child classes intact.
- Replaced the active renderer's outer and inner classes with one complete `b4-export-*` contract.
- Added a final NaviWriter runtime invariant that repairs document-header placement and any preview row produced by legacy code after DOM mutation.
- Added a visible B.4 marker inside NaviWriter for deployment/cache verification.
- Rotated the service-worker cache and expanded activation cleanup to remove every older `navios-*` cache.

## Phase B.5 service-worker updater repair
- Found the root cause of persistent old code: the previous worker precached 399 paths, 192 of which were absent, causing every new worker installation to fail and leaving the old worker active.
- Replaced the all-or-nothing manifest with a verified core shell and runtime caching.
- Made navigation, JavaScript and CSS network-first with offline fallback.
- Registered the worker with `updateViaCache: none`, explicit update and skip-waiting behavior.
- Added a one-time controller-change reload and Cloudflare no-cache headers for shell code.
- Added B.5 cache keys to the NaviWriter iframe and critical assets.
- Added `public/update-reset.html` as a deliberate recovery path for browsers trapped behind an older failed service worker. It unregisters NaviOS workers and deletes only `navios-*` Cache Storage entries; it does not clear IndexedDB or localStorage documents.
- Replaced obsolete Phase B.4 packaging checks with a B.5 contract that verifies every core asset exists.

## NaviWriter standalone comparison and offline-asset audit
- Compared the supplied standalone NaviWriter against the embedded B.5 copy by relative path, size and SHA-256.
- Found no standalone-only files; 45 shared files are byte-identical, five are intentionally different, and two Phase B files exist only in NaviOS.
- Confirmed neither standalone nor embedded NaviWriter contains or configures PDF.js CMaps, standard fonts, or PDF.js WASM resources.
- Classified the 191 historical PDF.js auxiliary paths as stale service-worker manifest entries, not dropped standalone assets.
- Added a regression check for all local HTML references and unsupported PDF auxiliary configuration.

## Phase B.6 authoritative NaviWriter renderer
- Confirmed B.5 assets were linked and executing; the visible B.5 marker proved deployment was current.
- Replaced the export preview at the function level with a final inline-layout renderer appended after every historical definition.
- Removed reliance on legacy export classes, hierarchy rails, and cascade specificity for the export preview.
- Replaced the broad Phase B mutation repair with a narrow, scheduled document-header invariant.
- Added a visible B.6 marker and rotated iframe, asset, and service-worker cache keys.

## Phase B.7 Semantic Export Studio reimplementation
- Identified the screenshot as `semantic-export.js`'s Export Studio, not the compile preview previously modified.
- Found the direct layout defect: each semantic-export tree row emitted rail, number and copy children while its stylesheet defined only two grid columns.
- Reimplemented `hierarchyMarkup()` with an exclusive two-column `se7-*` contract and removed the decorative rail element.
- Added an exact screenshot-text regression test and a visible `Semantic Export B.7` marker inside the dialog.

## Phase B.8 System Center and mobile Documents header
- Reimplemented the former workspace-status/quick-panel overlap as a single System Center component.
- Clicking the system status icon opens System Center; clicking time/date opens NaviTime.
- Added stable System Center access inside Settings.
- Reimplemented NaviWriter's Documents header as an atomic component using ResizeObserver-based container sizing; Expand, Collapse and count move together.

## Phase B.9 Workspace Status app and compact Documents controls
- Promoted Workspace Status from a floating popover to a real NaviOS application route, inheriting standard drag, resize, minimize, maximize and stacking behavior.
- Routed the system status icon to Workspace Status and time/date to NaviTime.
- Replaced the awkward full-width Settings insertion with a normal card inside the Settings overview grid.
- Reduced NaviWriter Documents heading, button and count typography and control height while retaining the atomic responsive header.
