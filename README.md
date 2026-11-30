# NaviOS

> A local-first browser desktop for writing, media, files, development, packaging, capture, reading, organization, customization, and optional connected services.

## Development attribution

NaviOS was developed with extensive assistance from **Microsoft Copilot powered by GPT-5.6**. Microsoft Copilot performed most of the code implementation, debugging, automated testing, packaging, security review, and technical documentation work. The project owner established the product vision, requirements, priorities, design direction, acceptance criteria, and staged roadmap; supplied the source builds; reviewed the results; reported defects; and guided each revision. In practical terms, the owner directed the project while the AI assistant carried out most of the implementation work. Because AI-generated code can contain mistakes, contributors should review changes, run the repository checks, and treat the security audit as evidence rather than a guarantee.

NaviOS is an open-source desktop environment built with standard web technology. The project is designed to run from static hosting while still behaving like a coherent personal workspace: applications open in movable windows, share a Files library, follow common themes and accessibility settings, work offline where browser APIs permit, and avoid uploading ordinary content unless the user explicitly chooses an export or connected service. NaviOS is not a cosmetic “desktop homepage.” The repository contains the complete shell, applications, local dependencies, service-worker assets, automated tests, documentation, reference fixtures, and optional service contracts needed to run and study the project.

NaviOS has not reached a public production release. The current repository is an integrated development build. Features are substantial, but compatibility still depends on browser storage, media codecs, camera support, memory limits, worker behavior, and the quality of any separately operated backend. Treat repository tags and release ZIP checksums as the eventual canonical distribution, keep backups of valuable data, and read [KNOWNISSUES.md](KNOWNISSUES.md) before relying on a feature.

## Install and use NaviOS

The intended downloadable release is one ZIP containing the complete repository, including `public/`, tests, documentation, optional reference services, licenses, and verification scripts. Download the release ZIP, verify its SHA-256 checksum when one is provided, and extract the archive without flattening its directories. The application must be served over HTTP or HTTPS. Opening `public/index.html` directly through `file://` will break ES modules, service workers, Web Workers, camera permissions, and other browser security features.

For a quick local launch, install Python 3 and run this command from the extracted repository root:

```bash
python3 -m http.server 8080 -d public
```

Then open `http://localhost:8080`. Node.js is not required for ordinary use, but maintainers should use the version declared in `.nvmrc` and `.node-version`, then run `npm run verify`. The repository currently supports Node 20.20 or later through the declared range. Do not globally change the repository to ES-module mode without auditing CommonJS tools.

For static deployment, publish the contents of `public/` to Vercel, GitHub Pages, Netlify, or another HTTPS static host. Preserve paths exactly, enable normal static-file caching, and do not inject private tokens into frontend environment files. After replacing an existing deployment, close open NaviOS tabs and use the update/reset page or clear site data if the old service worker remains active. Browser storage belongs to the deployment origin, so changing domains creates a separate local data area.

The first launch creates the default owner profile. Use Settings to choose a theme, wallpaper, accessibility preferences, backup policy, connected-service configuration, and Resource Limits profile. Files, application state, profiles, and most histories are stored locally in IndexedDB or Web Storage. Export backups before clearing browser data, changing domains, using private browsing, or testing destructive storage behavior.

## Screenshots

The following repository links are intentional placeholders. Add sanitized images to `docs/screenshots/` without changing the README links.

| View | Screenshot |
|---|---|
| Desktop overview | [NaviOS desktop](docs/screenshots/navios-desktop.png) |
| App shelf and windowing | [App shelf and windows](docs/screenshots/app-shelf-and-windows.png) |
| NaviPlayer library | [NaviPlayer](docs/screenshots/naviplayer-library.png) |
| NaviWriter editing workspace | [NaviWriter](docs/screenshots/naviwriter-editor.png) |
| NaviComics reader | [NaviComics](docs/screenshots/navicomics-reader.png) |
| Files and persistent folders | [Files](docs/screenshots/files-and-folders.png) |
| Mobile/small-screen layout | [Responsive layout](docs/screenshots/mobile-layout.png) |
| Backup and restore tools | [Backup and restore](docs/screenshots/backup-and-restore.png) |

See [docs/screenshots/README.md](docs/screenshots/README.md) for expected filenames, recommended dimensions, file-size guidance, and the privacy checklist.

## Desktop shell and system features

The shell provides movable and resizable windows, minimize/maximize/close controls, an application shelf and drawer, workspaces, keyboard navigation, responsive behavior, themes, wallpaper, accent colors, transparency, reduced-motion support, high-contrast handling, notifications, Control Center surfaces, NaviStatus diagnostics, and an offline manual under Settings → How-to & safety. Utility windows use shared scrolling behavior while editors, media players, camera views, and filesystem interfaces keep application-owned scroll regions.

Profiles allow an owner account to create additional local profiles and block applications. The owner retains the historical unprefixed storage namespace for compatibility. Additional profiles use namespaced Web Storage and IndexedDB databases. App blocks are enforced in the launcher, launch path, and already-open window layer. This is useful local separation, not encryption or operating-system isolation; scripts and developer tools with access to the same browser origin can still inspect origin data.

Settings includes centralized Resource Limits for NaviPack, NaviCode, and Files. Safe, Balanced, High, and Custom profiles govern adjustable processing limits such as archive input/output size, file count, expansion ratio, XZ memory, editor size, session persistence, batch operations, and preview thresholds. Security invariants including path-traversal rejection, null-byte rejection, archive integrity checks, password non-persistence, and workspace permission rules cannot be disabled.

## Applications

### Files

Files is the shared local library. It manages folders, documents, media, imports, downloads, trash, previews, copy/move/rename operations, workspace visibility, and application handoff. Files state is persisted in IndexedDB and scoped by NaviOS profile. Large or specialized archive work is delegated to NaviPack rather than reimplemented. Browser quota and storage eviction remain real constraints, so external backups are essential.

### NaviWriter

NaviWriter is the long-form writing and document workspace. It supports rich editing, multiple document formats, manuscript-oriented workflows, writing history, sprint tools, document import/export, PDF-related workflows, and recovery. It includes local dependencies such as PDF.js, Mammoth, and OCR-related components where configured. The current full application remains inside NaviOS; the discontinued NaviWriter Portable line is historical and should not be described as maintained.

### NaviPlayer

NaviPlayer manages local video and audio libraries, playlists, captions, playback progress, resume history, artwork, waveform-related features, HLS support, TV-oriented controls, and maintenance/backup tools. It can work with persistent folders where the browser supports handles. Codec support depends on the browser and device. NaviPlayer data should be backed up before rescans, restore tests, or bulk maintenance.

### NaviComics and reading tools

NaviComics provides a local comic/archive reading experience with library and reader views. Document and image viewers elsewhere in NaviOS complement the comics workflow. Exact archive and rendering support varies with the bundled parsers and browser memory.

### NaviPhotos

NaviPhotos provides a gallery and editing destination for still images and captures. NaviCamera can open recent captures in NaviPhotos. Image decoding and very large-image behavior remain browser-dependent.

### NaviCamera

NaviCamera is a private-by-default capture workspace. It supports photo, video, burst, interval, document-style capture, screenshot-related flows, camera switching, crop zoom, brightness, filters, grid/mirror behavior, recent captures, Files integration, and NaviPhotos handoff. The application does not start the camera automatically. Browser permission, secure-origin requirements, hardware availability, and codec support apply.

### NaviCode

NaviCode is the local code editor and optional remote-workspace client. J.1 provides CodeMirror 6, tabs, Files integration, syntax packages, executable language packs with consent, preview, session persistence, recovery, themed completion, and responsive layout. J.2 adds project snapshots, project-wide search, JavaScript/TypeScript Problems, per-file History, dependency evidence, definitions/references/rename planning, and restrictive sandboxed preview. J.3 defines `navicode.remote/1`, a bring-your-own-backend protocol for workspaces, files, commands, Git, ports, terminals, capability negotiation, explicit upload planning, ETag conflict protection, short-lived WebSocket tickets, and operator disclosures. The included reference backend is a safe conformance server and deliberately refuses actual process execution.

### NaviPack

NaviPack is the integrated packaging, archive, inspection, and build application. Gather imports files, folders, ZIP/TAR families, BZIP2, XZ, 7z, and RAR. Inspect identifies entries, dependencies, missing files, cycles, dynamic references, case collisions, duplicate IDs, JSON failures, and other project evidence. Build Contracts define Application or Bundle intent, entry points where required, output modes, policies, exclusions, versions, worker strategy, compression, and security settings. Bundle mode packages arbitrary documents without inventing an entry point. Supported outputs include ZIP with optional AES-256, TAR, GZIP, TAR.GZ/TGZ, BZIP2/TAR.BZ2, XZ/TAR.XZ, and consent-gated 7z with solid and encryption controls. RAR is extraction/conversion only. Resource-heavy engines load lazily in Workers and are preceded by explicit warnings.

### NaviNotes, NaviDate, NaviMail and utilities

NaviNotes handles lightweight notes and quick information. NaviDate provides date, calendar, and scheduling-related utility surfaces. NaviMail and connected communication surfaces depend on their configured integration state. NaviStatus reports local subsystem evidence, network state, configured NaviBypass information, and NaviCode backend configuration without claiming that configuration alone means a service is connected. Additional utilities include settings, backup/restore, controls, diagnostics, and application-specific maintenance panels.

## Offline behavior and backups

The service worker precaches the shell and local runtime assets, including bundled libraries and dormant WASM engines needed by supported applications. First load and updates require a successful network visit. Connected services, remote workspaces, external URLs, and some imported content are not magically made offline. Backups should include Files, application state, settings, profiles, and any app-specific export formats needed for recovery. Test restore procedures against a disposable profile before trusting them with irreplaceable content.

## Connect NaviBypass and adjacent services

NaviBypass is optional and must run on a separate origin. Open Settings, locate the NaviBypass or connected-service configuration, and enter only the HTTPS origin supplied by the operator. Loopback HTTP is acceptable for local development. NaviOS rejects embedded credentials, paths, queries, fragments, and same-origin configurations where isolation is required. A compatible service must allow the NaviOS origin through CORS, validate browser origins, use TLS, apply request limits, avoid open-relay behavior, and disclose the operator. Do not place secrets in the public repository. NaviStatus distinguishes Unconfigured, Configured, and Unreachable evidence rather than converting a saved URL into a fictional health claim. “Adjacent” proxy or WebDAV-style services should follow the same separate-origin, explicit-consent, least-privilege model and their own documented protocol.

## Connect a NaviCode backend

Deploy a backend implementing the OpenAPI document in `reference-backend/openapi.yaml` and the security requirements in `docs/project-records/navicode/NAVICODE-J3-THREAT-MODEL.md`. Production execution requires OIDC/OAuth with PKCE or another strong identity layer, per-workspace authorization, rootless containers or stronger isolation, CPU/memory/PID/disk quotas, idle suspension, controlled outbound networking, metadata-service blocking, scoped secrets, immutable images, audit logs, backups, deletion, rate limits, and secure WebSocket handling. The backend must expose an authenticated `/v1/handshake` returning protocol `navicode.remote/1`, operator, region, capabilities, runtimes, and limits. Configure the backend origin in NaviCode’s Remote panel, authenticate, verify the disclosure, then create or select a workspace. Local projects are not uploaded automatically: NaviCode requests an upload plan, lists every path leaving the device, and commits only after approval. Real terminal channels use single-use short-lived socket tickets obtained over authenticated HTTPS; long-lived bearer tokens must never appear in WebSocket URLs.

## Development, verification, and project records

Run `npm run verify` before packaging. Relevant fixtures live under `tests/phase-j/`; historical releases, validation reports, dependency manifests, and implementation notes are organized under `docs/project-records/`. Static tests are not rendered-browser certification. Camera hardware, service-worker activation, media playback, touch/virtual keyboard behavior, physical memory pressure, large archives, and production remote backends still require hands-on testing.

NaviOS is intended to be open source under the MIT License, with third-party components retaining their respective licenses and notices. Read [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md), [KNOWNISSUES.md](KNOWNISSUES.md), and [CHANGELOG.md](CHANGELOG.md) before distributing a build.
