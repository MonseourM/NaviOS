# NaviOS AI and maintainer handoff

## Product contract
NaviOS is a static-hosted, local-first browser desktop. Preserve existing functionality and data. The user supplies source archives and requirements, reviews builds and tests behavior; do not assume the user edits code. Prefer staged work, explicit trade-offs, native NaviOS UI, responsive layouts, offline assets, and honest test boundaries.

## Current architecture
- `public/` is the runtime application and service-worker scope.
- `public/app.js` and windowing modules own the shell and app launch lifecycle.
- `AccountStorage` namespaces Web Storage and IndexedDB for non-default profiles. The owner/default profile intentionally retains legacy unprefixed data.
- `security-hardening.js` reapplies blocked-app policy after account/storage/mutation changes and guards `openApp`.
- `resource-policy.js` is the central processing-limit authority.
- Utility windows should scroll; specialized editors/media apps own their internal scroll regions.

## NaviPack
Integrated NaviOS child app, not a standalone product. Stage 12 is complete. Supported Bundle formats: ZIP, TAR, GZIP, TAR.GZ/TGZ, BZIP2/TAR.BZ2, XZ/TAR.XZ, 7z; RAR is extraction/conversion only. Heavy WASM engines are local, Worker-isolated and consent-gated. Never claim static presets prove rendered or media behavior. Historical records are under `docs/project-records/navipack/`.

## NaviCode
J.1/J.2 local features are implemented: CodeMirror 6, persistence, language packs, restrictive preview, project search, JS/TS Problems and bounded file History. J.3 is a BYO-backend protocol frontend. The included conformance backend does not execute processes. Production remote execution requires authentication, authorization, isolation, quotas, durable secure storage, network policy, secret management, audit logs and tested recovery. Stop rather than weakening these boundaries. Protocol/threat documents are under `docs/project-records/navicode/`.

## Current UI decisions
- NaviCode mobile uses a 96 px sticky two-row header and horizontally scrollable command strip.
- NaviStatus scrolls through `.status-app`; wheel events are forwarded to that definitive scroll container.
- NaviCamera uses a main capture column and compact right rail. Recent Captures and Quick Controls sit at the top of the rail; shortcut guidance is in normal flow below capture controls.
- NaviPack’s in-app icon is canonical across shell surfaces.

## Testing
Run `npm run verify`, relevant `tests/phase-j/` contracts, syntax checks and ZIP integrity. A passing static contract is not a rendered-browser pass. Browser/device/manual gates remain required for camera hardware, media playback, service-worker activation, touch, virtual keyboard, physical memory pressure and production remote backends.

## Documentation policy
Keep operational root documents limited to README, AI handoff, changelog, known issues, contributing, security, licenses and third-party notices. Put milestone/release/validation/dependency records under `docs/project-records/<area>/`. Do not move runtime files referenced by the application or service worker.
