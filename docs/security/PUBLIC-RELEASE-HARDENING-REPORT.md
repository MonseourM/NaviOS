# NaviOS Public Release Security Hardening Report

## Implemented

- Official runtime defaults to static Vercel; optional connected services are disabled and network requests refuse to run in static mode.
- Cloudflare `_headers`, `_redirects`, report-only CSP and separate static/self-hosted deployment guides.
- Archive and JSON guards reject path traversal, duplicate names, excessive entries or expansion, high compression ratios, dangerous depth/node counts and prototype keys.
- NaviPlayer restore independently enforces backup ZIP and JSON limits before extraction or writes.
- Persistent folder discovery skips hidden/system/development trees, caps depth at 64 and media files at 100,000, yields every 250 discoveries, and supports cancellation internally.
- Self-hosted Node APIs use exact-origin CORS, Fetch Metadata checks, browser headers, dotfile denial and token-bucket rate limits.
- GitHub `SECURITY.md`, Dependabot, CodeQL/security workflow, issue template, vendored hash verifier and CycloneDX SBOM generator.
- PostMessage inventory and manual Cloudflare, folder, import, bridge and connected-service checklist.

## Load checks

- 20,000 archive entries validated in approximately 103–117 ms in the development container.
- 100,000 JSON nodes validated in approximately 98–101 ms.
- Full backup, tamper detection, restore rollback, artwork, captions, status history, compact viewport and canonical project tests passed.

These timings are container observations, not browser guarantees. Chrome/Edge permission prompts, Vercel headers/service-worker transitions and optional connected services remain explicit manual release gates.

## Deliberately deferred

- Enforced shell-wide CSP. Report-only remains appropriate until inline execution and app-specific violations are removed.
- Complete DOM-XSS migration. Dynamic rich-content sinks require staged sanitization and regression tests.
- Public NaviBypass hosting. Safe public operation requires identity, abuse response, monitoring, quotas and restricted egress, not merely repository code.
- Cloudflare Worker proxy. The official deployment is static; a Worker needs runtime-specific SSRF controls and parity tests.
- Cryptographic backup signatures. Checksums provide integrity; authenticity needs a real signing-key trust model.
