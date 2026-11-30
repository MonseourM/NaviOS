# Final NaviOS Security Audit

**Assessment date:** 2026-11-22  
**Target:** official static Vercel build plus optional open-source connected components  
**Conclusion:** reasonable defense-in-depth for an experimental local-first web desktop; not a security boundary equivalent to a native multi-user OS and not appropriate for high-value secrets.

## Security model

The official build is static. Connected proxy, hosted browser, hosted storage and NaviBypass capabilities are disabled and frontend requests refuse to run in static mode. Browser storage, local file handles and decoded media remain subject to the browser profile, extensions, device security, codec/parser vulnerabilities and available memory.

## Controls confirmed

- Exact-origin CORS, cross-site rejection, SSRF host/DNS/private-address/redirect restrictions, timing-safe token comparison, response/time ceilings and token-bucket limits in the optional Node proxy.
- Vercel `vercel.json` headers/caching, HTTPS/HSTS guidance; Cloudflare `_headers`/`_redirects` retained for alternative hosting, permissions policy, no-referrer, nosniff, frame restrictions and report-only CSP.
- Archive traversal, duplicate-name, compression-ratio, entry-count, total-size, JSON-depth/node and prototype-key defenses.
- Purpose-specific capacity: uncapped NaviPlayer source media; NaviComics 256 GiB compressed/1 TiB declared/250k entries/8 GiB page; tighter backups and documents.
- NaviPlayer backup schema/checksum validation, validate-only inspection, rollback snapshot and post-write verification.
- File-intent origin/source/payload checks; imported HTML scheme/style sanitization; service-worker API/auth/range/cross-origin bypass and asset MIME mismatch rejection.
- Artwork encoded and decoded-size controls, vendored asset hashes, SBOM generation, GitHub CodeQL/Dependabot/audit workflow and private vulnerability-reporting guidance.
- Dormant code worker limits source/log/output size, disables network/storage/import/worker APIs, closes after execution and is parent-time-limited.

## Dynamic rendering and CSP status

A shared `NaviSecureRender` helper now provides URL filtering, inert text APIs and conservative rich-HTML sanitization for future migrations. Existing high-risk NaviWriter imported HTML received additional scheme/style protections. Full automatic conversion of every dynamic template was intentionally not attempted: the audit inventory contains trusted static templates, rich editor/import surfaces and generated interfaces that require app-specific regression work.

The generated CSP compatibility inventory currently reports:

- 4 inline script blocks
- 9 inline event-handler occurrences
- 1 eval-like occurrence (the bounded dormant runner)
- 13 `srcdoc` occurrences
- 2 dynamic script creation occurrences

CSP remains report-only. Enforcing `script-src` now would either break features or require broad `unsafe-*` exceptions. The next safe migration is application-by-application, beginning with shell/Files/Settings, then NaviPlayer/NaviComics, then NaviWriter and remote/code surfaces.

## Residual high-priority risks

1. **DOM XSS and DOM clobbering:** many dynamic templates remain. Plain user data should progressively move to `textContent`/DOM construction; intentional rich HTML should use a maintained sanitizer and sandboxing.
2. **Same-origin blast radius:** a compromise in one ordinary same-origin app may reach shared browser storage or other app frames. High-risk rich-import, remote-browser and future code-runner surfaces should move to opaque or separate origins.
3. **Inter-app messaging:** important file intents are source/origin/schema checked, but a universal nonce-bound bridge protocol is not fully deployed. The dormant runner still requires a nonce handshake before productization.
4. **Parser/browser zero-days:** PDF/OCR/media/ZIP/JP2/document libraries require regular updates, fuzzing and browser isolation; repository code cannot eliminate unknown decoder vulnerabilities.
5. **NaviBypass:** safe public operation cannot be created solely through source code. It requires identity, abuse operations, quotas, monitoring, legal policy and restricted egress. Keep disabled on the official site.
6. **Operational ownership:** GitHub, Cloudflare and free-domain account compromise can replace the entire static application. Use passkeys/hardware keys, branch protection, scoped Vercel access and GitHub Releases as the canonical distribution.

## Testing completed in this environment

- Syntax checks for non-vendored JavaScript and Python compilation.
- Public-release, application-boundary, security-header, archive/JSON, service-worker, persistent-folder logic, NaviComics high-capacity, NaviPlayer backup/restore/artwork/caption/status and modal/tool-window regression suites.
- 20,000 archive-entry and 100,000 JSON-node stress fixtures.
- Simulated 4.5 GiB JP2 entry acceptance with traversal/duplicate/bomb rejection.
- Vendored SHA-256 manifest verification and canonical project verification.

## Testing not completed and therefore not claimed

- Live Vercel headers, redirects, report-only CSP collection and service-worker lifecycle.
- Real Chrome/Edge persistent folder prompts, revocation, browser restart or 25k/100k physical-file scans.
- Real 4.5 GiB JP2 decoding and ZIP64 page turning.
- Live proxy/NaviBypass penetration testing, public abuse testing or production dependency advisory access.
- Independent third-party audit.

## Release recommendation

The static Vercel build is appropriate for an experimental public release if connected services remain disabled, GitHub security controls are enabled and the manual release checklist is performed. Do not describe NaviOS as secure storage, do not host an anonymous NaviBypass relay, and do not enforce CSP until its compatibility inventory has been reduced application by application.


## Vercel migration note

The official profile now deploys `public/` through Vercel with no framework and no Functions. `scripts/vercel-preflight.mjs` rejects oversized assets, missing security headers, connected capabilities, serverless code under the public output, and catch-all shell rewrites. Live Vercel response headers, DNS/certificate attachment, CDN behavior and service-worker updates remain manual release gates.
