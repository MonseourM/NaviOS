# NaviOS source security audit

**Scope:** static frontend, deployment headers, service worker, profile/storage boundaries, NaviCode local/remote execution surfaces, NaviPack archive engines, NaviBypass/connected-service assumptions, secrets handling, and dependency metadata.

**Method:** manual source review, repository-wide pattern scanning, existing security contracts, `npm audit --omit=dev`, canonical verification, and targeted review of trust-boundary code. This was not a live penetration test, production backend assessment, browser exploit review, or independent third-party audit.

## Executive result
No embedded private keys, API secrets, or hard-coded production credentials were found by the repository scan. `npm audit --omit=dev` reported zero known package vulnerabilities in the installed dependency graph. Existing strengths include HTTPS-oriented deployment headers, HSTS, `nosniff`, no-referrer policy, camera/microphone Permissions Policy, profile database namespacing, archive safe-path and expansion checks, Worker isolation for heavy parsers, explicit 7z consent, transient archive passwords, separate-origin remote-service validation, ETag saves, explicit remote upload approval, bounded JSON/audit/output handling, and short-lived WebSocket tickets.

The repository should not be described as “secure” without qualification. The most important residual issue is that the deployment CSP is **Report-Only** and currently permits `'unsafe-inline'` and `'unsafe-eval'`. Dynamic code execution is intentionally present in the bounded offline JavaScript scratchpad Worker and is also used by some bundled tooling. Moving to an enforced CSP requires an inventory and migration plan rather than deleting those directives blindly.

## Findings

### SA-01: CSP is report-only and permissive
**Severity:** Medium. **Status:** Open, documented.

`vercel.json` supplies strong baseline headers, but `Content-Security-Policy-Report-Only` does not block violations. `script-src` permits inline scripts, eval-like execution, and blobs; `connect-src` permits all HTTPS/WSS endpoints; images/media/frames permit broad HTTPS sources. This weakens XSS containment if an injection defect exists.

**Recommendation:** collect violation reports; inventory inline scripts, generated previews, Workers, WASM and connected origins; move inline code to files or nonces/hashes; narrow `connect-src` through documented deployment configuration; separate preview requirements from the shell; then enforce CSP. Do not enforce prematurely because it could silently break core apps.

### SA-02: JavaScript scratchpad executes user code
**Severity:** Medium by design. **Status:** Mitigated, accepted feature risk.

`public/console-worker.js` uses `new Function`. Mitigations include a fresh Worker, code-size limit, output/log limits, network API stubs, disabled imports/storage/secondary Workers, strict mode, host-side termination, and no DOM. Worker isolation is not equivalent to a hardened OS sandbox, and browser-engine vulnerabilities remain possible.

**Recommendation:** keep the feature opt-in, retain strict timeouts, never add host API bridges, and consider a dedicated sandboxed cross-origin execution service or interpreter for higher assurance.

### SA-03: Profile isolation is logical, not cryptographic
**Severity:** Medium if misunderstood. **Status:** Documented.

Additional profiles receive namespaced Web Storage and IndexedDB databases, and app policy is enforced in multiple UI/launch layers. Same-origin scripts, developer tools, or a compromised deployment can still inspect all origin data.

**Recommendation:** describe profiles as convenience/privacy separation, not security accounts. Sensitive multi-user use requires separate browser/OS accounts or separate origins with authentication.

### SA-04: Connected backends define the highest-risk boundary
**Severity:** High when operators deploy execution. **Status:** Frontend mitigations present; operator responsibility remains.

NaviCode validates origins, requires HTTPS except loopback, negotiates `navicode.remote/1`, omits cookies, blocks redirects, bounds JSON, keeps tokens in memory by default or session scope, requires upload planning, uses ETags, and requests disposable WebSocket tickets. The included backend deliberately refuses process execution. A third-party backend can still expose remote command execution if deployed without isolation.

**Recommendation:** require OIDC/OAuth with PKCE, per-workspace authorization, rootless containers or microVMs, quotas, default-deny ingress, restricted egress, metadata blocking, scoped secrets, immutable images, patching, audit logs, backups, deletion, rate limits, origin checks, and one-time ticket replay prevention. Stop deployment if these controls are absent.

### SA-05: Archive and parser attack surface
**Severity:** Medium. **Status:** Strong mitigations; fuzzing gap remains.

NaviPack performs path validation, rejects absolute/traversal/null paths, limits input/output/file counts/ratios, tests integrity, isolates WASM engines in Workers, gates 7z, and omits RAR creation. Complex ZIP/TAR/RAR/7z/BZIP2/XZ parsers remain exposed to malformed input and memory pressure.

**Recommendation:** add a license-cleared malformed archive corpus, fuzz JS path/header parsers, pin and periodically review WASM engines, test cancellation under corruption, and execute large-file tests across current Chromium, Firefox and Safari.

### SA-06: Broad DOM HTML construction
**Severity:** Medium review burden. **Status:** Open engineering debt.

NaviOS uses `innerHTML` extensively for application UI. Much content is static or escaped, but the volume makes manual trust analysis difficult and increases the consequence of a missed untrusted interpolation.

**Recommendation:** use `textContent` and element construction for user-controlled values, centralize trusted templates, introduce a reviewed sanitizer only where rich HTML is necessary, and add automated sinks/sources checks. Never pass remote, filename, metadata, document, or archive values into HTML templates without escaping.

### SA-07: Service-worker supply and rollback risk
**Severity:** Medium. **Status:** Partially mitigated.

The service worker is powerful over the deployment origin. `sw.js` and `index.html` use no-store/no-cache deployment headers and checks exist, but interrupted updates and compromised hosting remain material risks.

**Recommendation:** publish checksums/releases, protect the hosting account with MFA/passkeys, review deployment permissions, test update/rollback, avoid runtime-generated service workers, and provide a visible cache-reset path.

### SA-08: External navigation and embedded content
**Severity:** Low to Medium. **Status:** Requires continuing review.

NaviOS supports browser-like and preview surfaces. Sandboxed previews remove privileged access, and sanitized document previews inject restrictive CSP. Any new `window.open`, external iframe, or `_blank` path must preserve `noopener`, `noreferrer`, URL-scheme validation, and explicit user intent.

### SA-09: Secrets and reporting hygiene
**Severity:** Low. **Status:** Improved.

No repository secret was found in the scan. Documentation now directs vulnerability reports to GitHub Private Vulnerability Reporting or private draft advisories and does not request a maintainer email address.

## Positive controls observed
- Local libraries and pinned WASM assets instead of runtime CDNs for core tools.
- SHA-256 manifests and third-party license records for archive engines.
- Password non-persistence in NaviPack contracts and metadata.
- Safe archive paths and no RAR creation.
- Worker termination and cancellation paths.
- Restricted NaviCode preview sandbox.
- Remote fetches with `credentials: "omit"`, `cache: "no-store"`, `redirect: "error"`, and `no-referrer`.
- Short-lived WebSocket ticket design instead of bearer tokens in URLs.
- Explicit upload manifest and approval before local files leave the device.
- Resource Limits separated from non-overridable security invariants.

## Priority actions
1. Plan and execute CSP enforcement migration.
2. Audit every untrusted-to-`innerHTML` flow and add regression linting.
3. Commission an independent review before advertising production remote execution.
4. Add malformed archive fuzz/property tests.
5. Test service-worker rollout and rollback on the real host.
6. Test profiles, backups, camera/media permissions, and connected services in current Chromium, Firefox, Safari, Android, and iOS/iPadOS.

## Conclusion
The static/local-first design and existing boundary checks provide a credible foundation, but the application has a large browser attack surface and intentionally processes active code, complex documents, media, and archives. The repository is suitable for continued open-source development with the documented precautions. The audit does not certify production remote execution or eliminate the need for independent review.
