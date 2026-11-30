# NaviOS Security Audit — 2026-11-21

## Scope and threat model

Static and targeted dynamic review of the unified NaviOS frontend, service worker, root Node proxy, Python remote service, NaviBypass relay/site, application bridges, backup/restore paths, vendored client libraries, deployment headers, and configuration examples. The target is reasonable resistance to malicious web content, cross-origin manipulation, SSRF, tampered backups, accidental secret disclosure, and resource exhaustion. This is not a claim of invulnerability or a substitute for an independent penetration test.

## Executive assessment

**Overall: moderate security posture, improved by this release.** Strongest areas are the read-only proxy URL policy, hostname allowlist, DNS/public-IP checks, redirect revalidation, response size/time ceilings, backup SHA-256 verification, restore rollback, and loopback-default services. Main residual risk is DOM XSS because NaviOS is a large same-origin application with extensive dynamic HTML rendering and no enforceable shell-wide Content Security Policy. NaviBypass intentionally expands network capability and must remain disabled or separately isolated unless explicitly required.

## Fixes applied

1. Removed wildcard CORS from `/api/proxy`; API CORS now reflects only the configured exact `APP_ORIGIN`.
2. Rejects mismatched `Origin` and `Sec-Fetch-Site: cross-site` before API work.
3. Added global `nosniff`, `no-referrer`, `SAMEORIGIN`, COOP, Permissions Policy, and HTTPS-only HSTS headers in Node and static-host `_headers` deployment configuration.
4. Denies dotfiles through Express static serving and disables caching for executable/config-like frontend text assets.
5. Removed NaviPlayer diagnostic fallback `postMessage(..., '*')`; target origin is derived and required.
6. Added a shell-level compact viewport advisory without injecting untrusted content.

## Findings

### High — DOM XSS exposure remains due to broad dynamic HTML rendering

Many shell/apps construct `innerHTML` and `insertAdjacentHTML`. Several paths correctly use escaping helpers, but the volume makes manual assurance difficult. A strict CSP is not safely deployable yet because the archive contains inline scripts, `srcdoc`, blob workers, delegated app frames, and an intentional sandboxed code runner. A future security phase should inventory sinks, replace untrusted HTML construction with DOM/textContent or a vetted sanitizer, then deploy a nonce/hash CSP incrementally.

### High when enabled — NaviBypass is an intentionally privileged network relay

The relay has quotas, leases, flow limits, loopback defaults, and target controls, but any browser-network relay materially enlarges abuse and egress risk. Keep NaviBypass disabled by default, bind to loopback during development, deploy behind TLS and authentication, isolate it from the main NaviOS origin, monitor quotas, and use a restrictive outbound firewall.

### Medium — Dependency advisory status could not be confirmed online

The npm advisory endpoint was blocked by the execution environment. Vendored dependency licenses and hashes are present, but hashes establish integrity, not absence of CVEs. CI should run `npm audit --omit=dev`, OSV-Scanner, and Dependabot/Renovate on every release. Pin and review upgrades for Express, ws, Cheerio, PostCSS, zip.js, hls.js, PDF.js, Tesseract, and media parsers.

### Medium — CSP rollout is blocked by compatibility debt

Proxy-rendered remote snapshots already receive sandboxed CSP. The main shell does not. Start with `Content-Security-Policy-Report-Only`, collect violations, isolate the code runner and remote browser on opaque/sandboxed origins, remove inline handlers/scripts, and graduate to enforcement. Do not blindly add a restrictive CSP now; that would break NaviOS and tempt unsafe `unsafe-eval` exceptions everywhere.

### Medium — Same-origin application breadth gives compromise a large blast radius

Most apps share one origin and browser storage. A successful XSS in one same-origin app may reach shared shell/storage APIs. High-risk apps such as NaviBypass, remote browsing, code execution, document import, and rich editors should move to sandboxed suborigins/iframes with narrow postMessage contracts.

### Medium — User-provided archives and documents remain parser risk

Backup ZIPs have schema/checksum/per-entry limits, but other application imports use complex vendored parsers. Continue enforcing per-file and aggregate uncompressed-size limits, entry-count limits, decompression ratio limits, MIME/signature verification, cancellation, and no active-content execution. Keep imported HTML sandboxed.

### Low — Secret heuristic produced one test fixture match

The only heuristic match was a stabilization test fixture, not a production private key or credential. Continue automated secret scanning with Gitleaks or GitHub secret scanning before publication.

## Existing controls confirmed

- HTTPS-only, credential-free proxy targets on port 443.
- Exact hostname allowlist and direct-IP rejection.
- Public-IP validation after DNS lookup, including redirect targets.
- Maximum proxy body size and timeout controls.
- Timing-safe secret comparison.
- Loopback default binding for Node, Python remote service, and NaviBypass.
- Sandboxed CSP for rendered remote snapshot HTML.
- Backup schema validation, SHA-256 checksums, size ceilings, validate-only mode, and restore rollback.
- Service worker cache versioning and update controls.

## Deployment requirements

1. Use HTTPS only; never expose development HTTP directly to the internet.
2. Set a random 32-byte-or-longer `PROXY_TOKEN`, exact `APP_ORIGIN`, exact `PUBLIC_ORIGIN`, and minimal `ALLOWED_HOSTS`.
3. Keep `HOST=127.0.0.1` unless a hardened reverse proxy terminates TLS, rate-limits, logs, and authenticates traffic.
4. Run NaviBypass separately and disabled unless actively needed.
5. Add reverse-proxy request limits: approximately 30 API requests/minute/IP burst 10 for snapshots, lower for expensive remote operations.
6. Run as an unprivileged user with read-only application filesystem and no cloud-instance metadata route.
7. Patch dependencies monthly and immediately for known exploited vulnerabilities.
8. Back up only non-sensitive data; browser local storage is not encrypted at rest against a hostile local profile or extension.

## Audit limitations

No external penetration testing, browser fuzzing, authenticated cloud-environment testing, or live dependency-advisory lookup succeeded in this environment. The root Node proxy integration test could not execute because root runtime dependencies are not included in this archive/package manifest. Static syntax, policy guards, NaviPlayer regression suites, Python compilation, relay tests, and project verification were run where available.
