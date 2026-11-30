# Known issues, limitations, and pre-release validation boundaries

NaviOS has not been publicly released. This document is intentionally broad: it records known defects, unsupported behavior, environmental limits, and features that are implemented but have not received sufficient rendered-browser or physical-device validation. A missing item is not proof that a workflow is defect-free. Keep backups, use disposable profiles for destructive tests, and report reproducible defects with browser version, operating system, window size, steps, expected behavior, actual behavior, and console output.

## Installation, updates, and offline caches

NaviOS must run from HTTP or HTTPS. `file://` cannot provide the origin, module, Worker, service-worker, camera, and storage behavior the project expects. Static hosts may keep older assets in browser and edge caches. An interrupted deployment can leave a new HTML shell paired with an old service worker or vice versa. Close all tabs, use `update-reset.html`, unregister the service worker, or clear site data when testing a replacement ZIP. Clearing site data also removes local Files and app databases unless they were exported. Moving between domains, subdomains, ports, or HTTP/HTTPS creates a new browser origin and therefore a new storage area.

Offline support begins only after a successful online load has cached the current build. Connected services, remote workspaces, arbitrary websites, external media, and operator-hosted backends remain network-dependent. A green browser network indicator does not authenticate or certify an external service.

## Browser storage and profiles

IndexedDB, Cache Storage, OPFS, and persistent folder handles vary across browsers. Private browsing may reduce quota or remove data when the session closes. Browsers can evict origin data under storage pressure. The owner profile retains legacy unprefixed databases so existing data does not disappear after profile support; additional profiles use `navios-profile:<id>:` prefixes. Profile switching reloads NaviOS to enter the selected namespace. Two profiles inside one live shell are unsupported. Profile separation is not encryption. Browser developer tools, injected same-origin code, or a compromised deployment can inspect origin storage.

App blocking is enforced at launcher, launch, and open-window layers, but it is a local policy feature rather than a hardened parental-control or enterprise security boundary. Settings remains accessible to avoid unrecoverable lockout. Permission changes should be tested after a full profile switch and reload.

## Responsive layout and accessibility

NaviCode and NaviPack are dense professional workspaces. At widths below 760 CSS pixels or heights below 520 pixels, a dismissible compact-workspace notice recommends rotating or maximizing before continuing. Dismissing the notice reveals horizontally scrollable controls; this does not guarantee that every workflow is comfortable on a phone. Mobile virtual keyboards can substantially reduce the usable editor area. Physical iOS/iPadOS Safari, Android Chrome, Firefox mobile, screen readers, switch access, high zoom, IMEs, and hardware keyboards require further testing.

Utility windows use shared scrolling, while editors and media apps own specialized scrolling. A newly added utility that accidentally opts into a specialized window class may still need an explicit scroll rule. Reduced motion and high contrast are supported where implemented, but not every third-party canvas or media control inherits them perfectly.

## Files

Files relies on browser storage and, where supported, File System Access handles. Handle permissions can expire between sessions. Copying, moving, previewing, or importing very large files can exceed quota or memory. File previews are convenience renderers, not forensic parsers. Batch limits are governed by Resource Limits. Archive creation and extraction belong to NaviPack. Trash and recovery behavior should not be treated as a replacement for external backups.

## NaviWriter

Complex document imports can lose unsupported formatting. PDF and OCR behavior depends on PDF.js, Tesseract-related assets, browser memory, page count, and source quality. Automated preset checks prove that required files and markers exist, not that OCR, manuscript rendering, Writing History, sprints, or every import/export path behaves correctly. Very large embedded images and long documents may require elevated Resource Limits or reduced-feature handling. NaviWriter Portable is discontinued and should not be presented as maintained.

## NaviPlayer

Playback depends on browser-supported codecs and containers. HLS support uses a local library where required, but DRM and unsupported codecs are outside scope. Persistent-folder handles may need renewed permission. Waveform analysis, large-library scans, metadata extraction, artwork, captions, playlists, resume history, and TV mode require continued device testing. Back up playlists and application data before rescanning or exercising restore operations. A successful structural preset does not certify paused next/previous behavior, caption rendering, media seeking, audio output, or physical-device playback.

## NaviComics, NaviPhotos, and document viewers

Large images, comic archives, malformed metadata, unusual color profiles, animated formats, and browser decoding limits can produce slow or failed rendering. Editing is not a nondestructive professional photo pipeline unless explicitly stated. Keep originals. Archive readers should not be assumed to support every extension merely because NaviPack can extract the underlying container.

## NaviCamera

Camera access requires a secure origin except browser-approved loopback development. Available devices, resolutions, focus, zoom, recording formats, microphone behavior, and camera switching vary by hardware and browser. Software crop zoom and brightness are not hardware controls. Document mode does not promise OCR or automatic edge detection. Video MIME selection can differ by browser. Screen capture depends on browser permission and may be unavailable on mobile. Recent Captures and Quick Controls have been reorganized, but physical phones, tablets, rotations, notches, split-screen windows, and virtual-keyboard interactions still need hands-on validation. The camera never starts automatically; permission must be explicitly granted.

## NaviCode local mode

JavaScript and TypeScript receive the richest project intelligence. HTML, CSS, Glimmer, JSON, and custom language packs remain searchable but do not automatically receive equivalent semantic diagnostics. TypeScript runs without a complete standard library set in some local analysis paths, so library/global diagnostics are intentionally constrained. Definition, reference, and rename results are plans that should be reviewed. Dynamic imports, string-built paths, generated files, frameworks, and bundler aliases cannot always be resolved statically.

History records up to 20 deduplicated states per file after the feature is installed; it cannot recreate older edits. Large files may open in reduced or read-only modes according to Resource Limits. Preview remains sandboxed and is not a full browser tab: service workers, privileged NaviOS APIs, package installation, native terminals, and arbitrary same-origin access are restricted. Executable language packs require consent and remain bounded by the browser.

## NaviCode remote mode

J.3 is a bring-your-own-backend protocol. The included reference backend validates HTTP behavior but deliberately refuses shell, process, package, Git, preview-port, and production WebSocket execution. A saved backend URL means Configured, not Connected. A compatible backend must pass the authenticated `navicode.remote/1` handshake. Production operators must supply strong authentication, per-workspace authorization, rootless containers or stronger isolation, CPU/memory/PID/disk quotas, idle suspension, controlled network egress, metadata blocking, secret management, immutable images, vulnerability management, audit logs, backup/restore, deletion, rate limits, TLS, CORS allowlisting, and WebSocket origin checks.

Access tokens are memory-only by default and may be retained in session storage for the tab. Browser WebSockets cannot set Authorization headers, so NaviCode uses short-lived single-use tickets. Backend implementations must bind tickets to user, workspace, channel, origin, and expiry. Remote binary editing, resumable large uploads, collaborative editing, backend language-server transport, reconnection of active terminals, multi-region failover, and production container lifecycle are not complete promises.

## NaviPack

Application outputs require a credible HTML entry point; Bundle outputs do not. GZIP, BZIP2, and XZ are single-stream compressors and therefore accept one file. Use TAR.GZ, TAR.BZ2, or TAR.XZ for multiple files. TAR itself does not compress. ZIP encryption uses WinZip-compatible AES-256 through the bundled engine; some operating-system ZIP utilities cannot open AES archives. 7z is resource intensive, loads only after consent, and supports the reviewed LZMA2 profile. RAR is extraction/conversion only. Multi-volume RAR is unsupported because the selected engine does not genuinely provide it.

BZIP2, XZ, 7z, and RAR use local WASM/Worker paths with limits, but buffer-oriented engines can still exceed the comfort of constrained devices. The browser cannot promise arbitrarily large archives. Archive-bomb safeguards, output caps, expansion ratios, safe-path checks, and integrity tests reduce risk but cannot make malicious input harmless. OPFS staging depends on browser support. Cancellation terminates Workers, but browser cleanup after tab death remains implementation-defined. Static NaviWriter/NaviPlayer presets validate files, markers, workers, network rules, and hashes, not end-to-end application behavior.

## Connected services and NaviBypass

NaviBypass and adjacent services are separate trust boundaries. Use a separate HTTPS origin, except loopback HTTP during development. Do not configure public open relays. Services must validate allowed origins, apply request and response bounds, prevent DNS rebinding and private-network abuse, avoid leaking credentials, and identify the operator. NaviStatus reports configuration and bounded reachability evidence; it is not a penetration test or uptime monitor. Cloudflare Worker parity, hostile-internet abuse testing, reverse-proxy edge behavior, and operator hardening require deployment-specific review.

## Resource Limits

Safe, Balanced, High, and Custom profiles govern adjustable processing permissions, not physical guarantees. High does not give a mobile browser more RAM. Custom limits cannot disable path traversal prevention, absolute-path rejection, null-byte rejection, archive integrity, password non-persistence, sandboxing, or permission checks. Browser-reported memory and quota values may be missing or approximate. Extreme values can still cause tab termination or unfinished-work loss.

## Testing gaps before release

The repository includes extensive syntax, contract, fixture, native interoperability, archive, startup, security-boundary, and canonical-verification tests. The following remain mandatory before a public release: rendered Chromium, Firefox, and Safari passes; current Android and iOS/iPadOS passes; 200% text zoom; keyboard-only and screen-reader review; camera/microphone matrix; real service-worker update/rollback tests; large-file and low-storage behavior; media playback/caption tests; NaviWriter OCR/PDF tests; profile migration and restoration; destructive backup recovery; malformed archive corpus; production NaviBypass deployment review; and a real isolated NaviCode backend exercise. An independent security review is still desirable.

## Reporting defects

Use GitHub Issues for non-sensitive bugs and `SECURITY.md` for vulnerabilities. Include the exact release or commit, browser and OS versions, whether the app was installed fresh or updated, profile type, Resource Limits profile, connected-service state, reproduction steps, screenshots with private information removed, and console errors. Do not publish access tokens, private URLs, filenames, archive passwords, or personal media in a public report.
