# Alternative static deployment on Cloudflare Pages

## Build settings

- Framework preset: None
- Build command: leave blank, or `python scripts/verify-project.py`
- Build output directory: `public`
- Production branch: a protected `release` or `main` branch
- Node/Python server files are not deployed from `public`

Vercel is the official deployment target. This compatibility guide is retained for forks. The committed `public/runtime-config.js` remains deliberately `profile: 'static'`. Snapshot proxy, hosted browser, hosted storage and NaviBypass are disabled. Do not place tokens in any file under `public`; every visitor can download those files.

## Cloudflare settings

1. Enable Always Use HTTPS and Automatic HTTPS Rewrites.
2. Keep Universal SSL enabled.
3. Enable Web Analytics only if the privacy trade-off is acceptable.
4. Protect the Cloudflare and GitHub accounts with passkeys or hardware security keys.
5. Connect Pages to a protected repository branch, require pull-request checks, and prevent force pushes.
6. If a custom free domain may be reclaimed, treat GitHub Releases as the canonical distribution and do not use the domain for identity or account recovery.

`public/_headers` provides browser security headers and a report-only CSP. `public/_redirects` provides shell fallback while preserving explicit diagnostic/update pages. Do not convert the report-only CSP to enforcement until the browser console is clean across all applications.

## Connected forks

Connected services are not part of the official Pages instance. Fork owners must explicitly change the deployment profile, host services on separate HTTPS origins, configure secrets server-side, and follow `docs/deployment/SELF-HOSTED-CONNECTED.md`.
