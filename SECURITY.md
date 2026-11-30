# Security policy

## Supported version
Security fixes target the latest commit on the default branch and the most recent repository ZIP. Older snapshots are not supported unless a maintainer explicitly backports a fix.

## Report a vulnerability
Do not disclose working exploits, credentials, private URLs, personal files, or tokens in a public issue. Use **GitHub Private Vulnerability Reporting** when available, or create a **private draft security advisory** in the repository. If private reporting is unavailable and the issue contains no exploit details, open a minimal public issue requesting a private security channel. Ordinary non-sensitive defects belong in GitHub Issues; proposed fixes may be submitted through pull requests. No private email address is required or published.

Include the affected commit/tag, static or connected deployment mode, browser/server versions, reproduction conditions, impact, and the smallest safe proof of concept. Aim for coordinated disclosure. Remediation timing depends on severity, exploitability, and maintainer availability.

## Trust boundaries
The static frontend, browser-origin storage, imported files, executable language packs, archives, NaviBypass, NaviCode backends, and third-party deployment operators are separate trust boundaries. Never place secrets in `public/`, runtime configuration, generated HTML, issues, logs, screenshots, or repository history. Browser profiles provide namespacing, not encryption or OS isolation.

## Deployment minimums
Use HTTPS, HSTS, `nosniff`, a restrictive Permissions Policy, a reviewed Content Security Policy, no public open relay, explicit CORS/origin allowlists, bounded request/response sizes, dependency pinning, and service-worker update tests. Connected execution services additionally require strong authentication, workspace authorization, process isolation, CPU/memory/PID/disk quotas, network policy, secret management, audit logs, backup/restore, deletion, and abuse controls.

## Security audit
The current source-based audit is in [`docs/security/SECURITY-AUDIT.md`](docs/security/SECURITY-AUDIT.md). It is not a penetration test or warranty.
